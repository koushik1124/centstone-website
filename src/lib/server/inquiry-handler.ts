import {
  isHiringModel,
  type InquirySubmission,
  normalizeInquiry,
  validateInquiry,
  type EmployerInquiryValues,
  type InquiryErrors,
} from '../validation/inquiry';
import {
  getInquiryConfig,
  sendInquiryEmail,
  type SendInquiryEmailParams,
  type SendInquiryEmailResult,
} from './inquiry-email';

const MAX_BODY_BYTES = 16 * 1024;
const ALLOWED_KEYS = new Set(['workEmail', 'role', 'hiringNeeds', 'website', 'hiringModel']);
const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9._:/-]{8,256}$/;

export interface RateLimitDecision {
  allowed: boolean;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string, nowMs: number): RateLimitDecision;
}

/**
 * Lightweight in-memory fixed-window rate limiter.
 *
 * Serverless limitation: state lives only inside the current Node.js process.
 * On multi-instance or serverless deployments (e.g., Vercel), cold starts reset
 * counters and parallel instances do not share counts. Pair this with platform
 * edge/WAF rate limiting before opening the endpoint to broad public traffic.
 */
export function createRateLimiter({
  windowMs = 10 * 60 * 1000,
  maxRequests = 5,
  maxEntries = 5000,
} = {}): RateLimiter {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  function pruneExpired(nowMs: number) {
    for (const [key, entry] of buckets) {
      if (entry.resetAt <= nowMs) {
        buckets.delete(key);
      }
    }
  }

  return {
    check(key: string, nowMs: number): RateLimitDecision {
      if (buckets.size >= maxEntries) {
        pruneExpired(nowMs);
      }

      const existing = buckets.get(key);
      if (!existing || existing.resetAt <= nowMs) {
        // Bound memory even if every key is fresh.
        if (buckets.size >= maxEntries) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) {
            buckets.delete(oldestKey);
          }
        }
        buckets.set(key, { count: 1, resetAt: nowMs + windowMs });
        return { allowed: true, retryAfterSeconds: 0 };
      }

      if (existing.count >= maxRequests) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((existing.resetAt - nowMs) / 1000)
        );
        return { allowed: false, retryAfterSeconds };
      }

      existing.count += 1;
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
): Response {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export function isOriginAllowed(request: Request, allowedOrigins: string[]): boolean {
  const originHeader = request.headers.get('origin');
  if (!originHeader) return true;

  let normalizedOrigin: string;
  try {
    normalizedOrigin = new URL(originHeader).origin;
  } catch {
    return false;
  }

  if (allowedOrigins.length > 0) {
    return allowedOrigins.includes(normalizedOrigin);
  }

  try {
    return normalizedOrigin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function parseContentType(request: Request): boolean {
  const raw = request.headers.get('content-type') ?? '';
  const mediaType = raw.split(';', 1)[0]?.trim().toLowerCase();
  return mediaType === 'application/json';
}

async function readBoundedJson(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  const contentLength = request.headers.get('content-length');
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (Number.isFinite(parsedLength) && parsedLength > MAX_BODY_BYTES) {
      return {
        ok: false,
        status: 413,
        error: 'Request payload is too large.',
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Unable to read request body.',
    };
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      status: 413,
      error: 'Request payload is too large.',
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Request body must be valid JSON.',
    };
  }
}

function parsePayload(
  data: unknown
):
  | { ok: true; inquiry: InquirySubmission; honeypotTriggered: boolean }
  | { ok: false; error: string; fields?: InquiryErrors } {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return { ok: false, error: 'Invalid inquiry request.' };
  }

  const record = data as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (!ALLOWED_KEYS.has(key)) {
      return { ok: false, error: 'Unexpected fields in inquiry request.' };
    }
  }

  const { workEmail, role, hiringNeeds, website, hiringModel } = record;
  if (hiringModel !== undefined && !isHiringModel(hiringModel)) {
    return { ok: false, error: 'Invalid hiring model.' };
  }
  if (
    typeof workEmail !== 'string' ||
    typeof role !== 'string' ||
    typeof hiringNeeds !== 'string'
  ) {
    return { ok: false, error: 'All inquiry fields must be text values.' };
  }

  if (website !== undefined && typeof website !== 'string') {
    return { ok: false, error: 'Invalid inquiry request.' };
  }

  if (typeof website === 'string' && website.trim().length > 0) {
    return {
      ok: true,
      inquiry: { workEmail, role, hiringNeeds },
      honeypotTriggered: true,
    };
  }

  const rawInquiry: EmployerInquiryValues = { workEmail, role, hiringNeeds };
  const fields = validateInquiry(rawInquiry);
  if (Object.keys(fields).length > 0) {
    return {
      ok: false,
      error: 'Check the highlighted fields before continuing.',
      fields,
    };
  }

  return {
    ok: true,
    inquiry: { ...normalizeInquiry(rawInquiry), ...(hiringModel && { hiringModel }) },
    honeypotTriggered: false,
  };
}

function sanitizeIdempotencyKey(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  return IDEMPOTENCY_KEY_RE.test(trimmed) ? trimmed : undefined;
}

export interface InquiryHandlerDependencies {
  env?: Record<string, string | undefined>;
  sendEmail?: (params: SendInquiryEmailParams) => Promise<SendInquiryEmailResult>;
  rateLimiter?: RateLimiter;
  now?: () => Date;
}

export function createInquiryPostHandler(
  deps: InquiryHandlerDependencies = {}
) {
  const rateLimiter = deps.rateLimiter ?? createRateLimiter();
  const sendEmail = deps.sendEmail ?? sendInquiryEmail;
  const now = deps.now ?? (() => new Date());

  return async function POST(request: Request): Promise<Response> {
    const config = getInquiryConfig(deps.env ?? process.env);

    if (!isOriginAllowed(request, config.allowedOrigins)) {
      return jsonResponse(
        { ok: false, error: 'Cross-origin inquiries are not permitted.' },
        403
      );
    }

    if (!parseContentType(request)) {
      return jsonResponse(
        { ok: false, error: 'Content-Type must be application/json.' },
        415
      );
    }

    const currentDate = now();
    const limit = rateLimiter.check(getClientIp(request), currentDate.getTime());
    if (!limit.allowed) {
      return jsonResponse(
        {
          ok: false,
          code: 'rate_limited',
          error:
            'Too many inquiry attempts. Please wait a few minutes and try again, or contact us directly.',
        },
        429,
        { 'Retry-After': String(limit.retryAfterSeconds) }
      );
    }

    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) {
      return jsonResponse(
        { ok: false, error: bodyResult.error },
        bodyResult.status
      );
    }

    const parsed = parsePayload(bodyResult.data);
    if (!parsed.ok) {
      return jsonResponse(
        {
          ok: false,
          error: parsed.error,
          ...(parsed.fields ? { fields: parsed.fields } : {}),
        },
        400
      );
    }

    if (parsed.honeypotTriggered) {
      // Do not send email and never simulate success.
      return jsonResponse(
        { ok: false, error: 'Unable to accept this submission.' },
        400
      );
    }

    if (!config.configured) {
      return jsonResponse(
        {
          ok: false,
          code: 'unavailable',
          error:
            'Online inquiries are currently unavailable. Please contact us directly.',
        },
        503
      );
    }

    const idempotencyKey =
      sanitizeIdempotencyKey(request.headers.get('idempotency-key')) ??
      crypto.randomUUID();

    const result = await sendEmail({
      config,
      inquiry: parsed.inquiry,
      submittedAt: currentDate,
      idempotencyKey,
    });

    if (!result.ok) {
      console.error('[api/inquiries] delivery_failed');
      return jsonResponse(
        {
          ok: false,
          code: 'delivery_failed',
          error:
            "We couldn't send your inquiry. Please try again or contact us directly.",
        },
        502
      );
    }

    return jsonResponse(
      {
        ok: true,
        message:
          'Thank you for sharing your hiring requirements. Our team will be in touch.',
      },
      200
    );
  };
}
