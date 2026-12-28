import { createHash } from 'node:crypto';
import { fields, fileError, MAX_RESUME_BYTES, readCandidate, validateCandidate } from '../validation/resume';
import { createRateLimiter, getClientIp, isOriginAllowed, type RateLimiter } from './inquiry-handler';
import { getResumeConfig, sendResumeEmail } from './resume-email';
import { validateAttachment } from './resume-file';

const maxBody = MAX_RESUME_BYTES + 64 * 1024;
const allowed = new Set<string>([...fields, 'website', 'resume']);

function result(status: number, code?: string, headers?: Record<string, string>) {
  return Response.json({ ok: status === 200, code }, {
    status, headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

// Enforce the real byte count even when Content-Length is missing or inaccurate.
async function multipart(request: Request, type: string) {
  if (Number(request.headers.get('content-length')) > maxBody) return null;
  if (!request.body) throw new Error('Missing body');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBody) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(Buffer.concat(chunks), { headers: { 'Content-Type': type } }).formData();
}

interface Dependencies {
  env?: Record<string, string | undefined>;
  sendEmail?: typeof sendResumeEmail;
  rateLimiter?: RateLimiter;
}

export function createResumePostHandler({
  env = process.env, sendEmail = sendResumeEmail, rateLimiter = createRateLimiter(),
}: Dependencies = {}) {
  // Keep only digests and attempt state. Stable timestamps keep retries identical
  // for Resend. No form, email or file content is cached.
  const attempts = new Map<string, { time: number; pending: boolean; sent: boolean }>();

  return async function POST(request: Request) {
    const config = getResumeConfig(env);
    const origin = request.headers.get('origin');
    if (!origin || !/^https?:\/\/[^/?#@\s]+$/.test(origin) ||
        (env.ALLOWED_ORIGIN?.trim() && !config.allowedOrigins.length) ||
        !isOriginAllowed(request, config.allowedOrigins)) return result(403, 'origin');

    const type = request.headers.get('content-type') ?? '';
    if (!/^multipart\/form-data\s*;/i.test(type)) return result(415, 'multipart');
    const limit = rateLimiter.check(getClientIp(request), Date.now());
    if (!limit.allowed) return result(429, 'rate_limited', { 'Retry-After': String(limit.retryAfterSeconds) });

    let form: FormData | null;
    try {
      form = await multipart(request, type);
    } catch {
      return result(400, 'invalid_request');
    }
    if (!form) return result(413, 'too_large');
    const seen = new Set<string>();
    for (const [key, value] of form) {
      if (!allowed.has(key) || seen.has(key) || (key === 'resume') !== (typeof value !== 'string')) {
        return result(400, 'invalid_request');
      }
      seen.add(key);
    }
    if (form.get('website')) return result(400, 'invalid_request');
    const candidate = readCandidate(form);
    if (Object.keys(validateCandidate(candidate)).length) return result(400, 'invalid_fields');
    const file = form.get('resume');
    if (!file || typeof file === 'string' || fileError(file)) return result(400, 'invalid_file');
    const attachment = await validateAttachment(file);
    if (!attachment) return result(400, 'invalid_file');
    if (!config.configured) return result(503, 'unavailable');

    const token = request.headers.get('idempotency-key') ?? '';
    if (token && !/^[a-zA-Z0-9_-]{8,128}$/.test(token)) return result(400, 'invalid_request');
    const key = 'resume/' + createHash('sha256')
      .update(JSON.stringify([token, candidate, config.to])).update(attachment.content).digest('hex');
    const now = Date.now();
    for (const [id, entry] of attempts) {
      if (now - entry.time < 86400000) break;
      attempts.delete(id);
    }
    const attempt = attempts.get(key) ?? { time: now, pending: false, sent: false };
    if (attempt.sent) return result(200);
    if (attempt.pending) return result(409, 'pending');
    if (attempts.size >= 5000) attempts.delete(attempts.keys().next().value!);
    attempt.pending = true;
    attempts.set(key, attempt);
    try {
      attempt.sent = await sendEmail({
        config, candidate, attachment, submittedAt: new Date(attempt.time), key,
      });
      return attempt.sent ? result(200) : result(502, 'delivery_failed');
    } catch {
      return result(502, 'delivery_failed');
    } finally {
      attempt.pending = false;
    }
  };
}
