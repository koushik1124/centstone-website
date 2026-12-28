import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Allow Node's built-in test runner to resolve extensionless relative TS imports
// used by Next.js / bundler moduleResolution without changing tsconfig.json.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.[a-z]+$/i.test(specifier) &&
      context.parentURL?.startsWith('file:')
    ) {
      const candidateUrl = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(candidateUrl))) {
        return { url: pathToFileURL(fileURLToPath(candidateUrl)).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const { buildInquiryEmail, escapeHtml, getInquiryConfig } = await import(
  '../../src/lib/server/inquiry-email.ts'
);
const { createInquiryPostHandler, createRateLimiter } = await import(
  '../../src/lib/server/inquiry-handler.ts'
);

const VALID_ENV = {
  RESEND_API_KEY: 're_test_key_placeholder',
  INQUIRY_FROM: 'Centstone Inquiries <inquiries@example.com>',
  INQUIRY_TO: 'hiring@example.com',
  ALLOWED_ORIGIN: 'http://localhost:3000',
};

const VALID_BODY = {
  workEmail: 'employer@example.com',
  role: 'Registered Nurse',
  hiringNeeds: 'Looking for two night-shift ICU nurses starting next month in New Jersey.',
};

function makeRequest(body, options = {}) {
  const {
    origin = 'http://localhost:3000',
    contentType = 'application/json',
    ip = '203.0.113.10',
    idempotencyKey,
    rawBody,
  } = options;

  const headers = {
    'x-forwarded-for': ip,
  };
  if (contentType !== null) headers['content-type'] = contentType;
  if (origin !== null) headers.origin = origin;
  if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;

  return new Request('http://localhost:3000/api/inquiries', {
    method: 'POST',
    headers,
    body: rawBody !== undefined ? rawBody : JSON.stringify(body),
  });
}

describe('inquiry email config & template', () => {
  it('detects missing or malformed environment configuration without throwing', () => {
    assert.equal(getInquiryConfig({}).configured, false);
    assert.equal(
      getInquiryConfig({ ...VALID_ENV, RESEND_API_KEY: '   ' }).configured,
      false
    );
    assert.equal(
      getInquiryConfig({ ...VALID_ENV, INQUIRY_FROM: 'not-an-email' }).configured,
      false
    );
    assert.equal(
      getInquiryConfig({ ...VALID_ENV, INQUIRY_TO: 'Name <bad@example.com>' }).configured,
      false
    );
    const valid = getInquiryConfig(VALID_ENV);
    assert.equal(valid.configured, true);
    assert.deepEqual(valid.allowedOrigins, ['http://localhost:3000']);
  });

  it('escapes all HTML special characters in user-provided content', () => {
    assert.equal(
      escapeHtml(`<script>alert("x")</script> & 'y'`),
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;'
    );

    const email = buildInquiryEmail(
      {
        workEmail: 'test@example.com',
        role: 'Nurse <script>alert(1)</script>\r\nInjected',
        hiringNeeds: 'Line 1 <b>bold</b>\nLine 2 & "quotes"',
      },
      new Date('2026-12-27T07:00:00.000Z')
    );

    assert.ok(!email.subject.includes('\r') && !email.subject.includes('\n'));
    assert.ok(email.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!email.html.includes('<script>'));
    assert.ok(email.html.includes('Line 1 &lt;b&gt;bold&lt;/b&gt;<br>Line 2 &amp; &quot;quotes&quot;'));
    assert.ok(email.html.includes('December 27, 2026 at 7:00 AM UTC'));
    assert.ok(email.text.includes('test@example.com'));
    assert.ok(email.text.includes('December 27, 2026 at 7:00 AM UTC'));
    assert.doesNotMatch(email.html + email.text, /2026-12-27T/);
    assert.ok(email.text.includes('Centstone Services'));
  });
});

describe('POST /api/inquiries handler', () => {
  it('accepts a valid inquiry (including personal email) and passes normalized data + idempotency key', async () => {
    const sent = [];
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      now: () => new Date('2026-12-27T07:00:00.000Z'),
      sendEmail: async params => {
        sent.push(params);
        return { ok: true, id: 'mock_email_123' };
      },
    });

    const response = await handler(
      makeRequest(
        { ...VALID_BODY, role: '  Registered Nurse  ', website: '' },
        { idempotencyKey: 'attempt-12345678' }
      )
    );
    const data = await response.json();

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(data.ok, true);
    assert.equal(
      data.message,
      'Thank you for sharing your hiring requirements. Our team will be in touch.'
    );
    assert.equal(sent.length, 1);
    assert.equal(sent[0].inquiry.workEmail, 'employer@example.com');
    assert.equal(sent[0].inquiry.role, 'Registered Nurse');
    assert.equal(sent[0].idempotencyKey, 'attempt-12345678');
    assert.equal(sent[0].config.from, VALID_ENV.INQUIRY_FROM);
    assert.equal(sent[0].config.to, VALID_ENV.INQUIRY_TO);
  });

  it('rejects invalid email and empty fields with 400 and field errors', async () => {
    let called = false;
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      sendEmail: async () => {
        called = true;
        return { ok: true, id: 'should_not_send' };
      },
    });

    const resInvalid = await handler(
      makeRequest({ workEmail: 'not-an-email', role: '', hiringNeeds: '' })
    );
    const dataInvalid = await resInvalid.json();

    assert.equal(resInvalid.status, 400);
    assert.equal(dataInvalid.ok, false);
    assert.ok(dataInvalid.fields.workEmail);
    assert.ok(dataInvalid.fields.role);
    assert.ok(dataInvalid.fields.hiringNeeds);
    assert.equal(called, false);
  });

  it('enforces character limits matching client validation', async () => {
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      sendEmail: async () => ({ ok: true, id: 'should_not_send' }),
    });

    const response = await handler(
      makeRequest({
        workEmail: `${'a'.repeat(60)}@${'b'.repeat(200)}.com`,
        role: 'A',
        hiringNeeds: 'Too short',
      })
    );
    const data = await response.json();

    assert.equal(response.status, 400);
    assert.ok(data.fields.workEmail);
    assert.ok(data.fields.role);
    assert.ok(data.fields.hiringNeeds);

    const tooLongRes = await handler(
      makeRequest({
        workEmail: 'valid@example.com',
        role: 'R'.repeat(101),
        hiringNeeds: 'N'.repeat(1501),
      })
    );
    const tooLongData = await tooLongRes.json();
    assert.equal(tooLongRes.status, 400);
    assert.ok(tooLongData.fields.role);
    assert.ok(tooLongData.fields.hiringNeeds);
  });

  it('rejects malformed JSON, non-JSON content-type, unexpected keys, non-string fields, and oversized payloads', async () => {
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      sendEmail: async () => ({ ok: true, id: 'should_not_send' }),
    });

    assert.equal(
      (await handler(makeRequest(VALID_BODY, { contentType: 'text/plain' }))).status,
      415
    );
    assert.equal(
      (await handler(makeRequest(null, { rawBody: '{invalid' }))).status,
      400
    );
    assert.equal(
      (await handler(makeRequest(['not', 'an', 'object']))).status,
      400
    );
    assert.equal(
      (await handler(makeRequest({ ...VALID_BODY, extra: 'unexpected' }))).status,
      400
    );
    assert.equal(
      (await handler(makeRequest({ ...VALID_BODY, role: 12345 }))).status,
      400
    );
    assert.equal(
      (await handler(makeRequest(null, { rawBody: JSON.stringify({ ...VALID_BODY, hiringNeeds: 'x'.repeat(20000) }) }))).status,
      413
    );
  });

  it('rejects cross-origin requests when Origin does not match ALLOWED_ORIGIN', async () => {
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      sendEmail: async () => ({ ok: true, id: 'should_not_send' }),
    });

    const response = await handler(
      makeRequest(VALID_BODY, { origin: 'https://evil.example' })
    );
    assert.equal(response.status, 403);
  });

  it('blocks honeypot submissions without sending email or simulating success', async () => {
    let called = false;
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      sendEmail: async () => {
        called = true;
        return { ok: true, id: 'should_not_send' };
      },
    });

    const response = await handler(
      makeRequest({ ...VALID_BODY, website: 'https://spam.example' })
    );
    const data = await response.json();

    assert.equal(response.status, 400);
    assert.equal(data.ok, false);
    assert.equal(called, false);
  });

  it('returns 503 unavailable honestly when email configuration is missing', async () => {
    const handler = createInquiryPostHandler({
      env: {},
      sendEmail: async () => {
        throw new Error('Should not be called');
      },
    });

    const response = await handler(makeRequest(VALID_BODY));
    const data = await response.json();

    assert.equal(response.status, 503);
    assert.equal(data.ok, false);
    assert.equal(data.code, 'unavailable');
  });

  it('returns 502 failure honestly when the email provider fails', async () => {
    const originalConsoleError = console.error;
    const logged = [];
    console.error = (...args) => logged.push(args.join(' '));

    try {
      const handler = createInquiryPostHandler({
        env: VALID_ENV,
        sendEmail: async () => ({ ok: false, reason: 'provider_error' }),
      });

      const response = await handler(makeRequest(VALID_BODY));
      const data = await response.json();

      assert.equal(response.status, 502);
      assert.equal(data.ok, false);
      assert.equal(data.code, 'delivery_failed');
      assert.equal(
        data.error,
        "We couldn't send your inquiry. Please try again or contact us directly."
      );
      // Ensure no PII or secrets are logged.
      const combinedLogs = logged.join('\n');
      assert.ok(!combinedLogs.includes(VALID_BODY.workEmail));
      assert.ok(!combinedLogs.includes(VALID_BODY.role));
      assert.ok(!combinedLogs.includes(VALID_ENV.RESEND_API_KEY));
    } finally {
      console.error = originalConsoleError;
    }
  });

  it('enforces lightweight per-IP rate limiting and resets after window expires', async () => {
    let nowMs = 1_000_000;
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    const handler = createInquiryPostHandler({
      env: VALID_ENV,
      rateLimiter: limiter,
      now: () => new Date(nowMs),
      sendEmail: async () => ({ ok: true, id: 'mock_ok' }),
    });

    assert.equal((await handler(makeRequest(VALID_BODY, { ip: '198.51.100.1' }))).status, 200);
    assert.equal((await handler(makeRequest(VALID_BODY, { ip: '198.51.100.1' }))).status, 200);

    const limited = await handler(makeRequest(VALID_BODY, { ip: '198.51.100.1' }));
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get('retry-after')) >= 1);

    // Different IP is unaffected.
    assert.equal((await handler(makeRequest(VALID_BODY, { ip: '198.51.100.2' }))).status, 200);

    // Original IP can submit again once the window expires.
    nowMs += 61_000;
    assert.equal((await handler(makeRequest(VALID_BODY, { ip: '198.51.100.1' }))).status, 200);
  });
});

describe('optional hiring recommendation', () => {
  for (const [id, label] of [
    ['contract-hiring', 'Contract Hiring'],
    ['contract-to-direct-hiring', 'Contract to Direct Hiring'],
    ['direct-hiring', 'Direct Hiring'],
    [undefined, undefined],
  ]) {
    it(`includes only the validated recommendation in both formats (${id ?? 'none'})`, async () => {
      let email;
      const handler = createInquiryPostHandler({
        env: VALID_ENV,
        sendEmail: async ({ inquiry, submittedAt }) => {
          email = buildInquiryEmail(inquiry, submittedAt);
          return { ok: true, id: 'mock' };
        },
      });
      const response = await handler(makeRequest({ ...VALID_BODY, hiringModel: id }));
      assert.equal(response.status, 200);
      for (const body of [email.html, email.text]) {
        assert.equal(body.includes('Recommended hiring model'), Boolean(label));
        if (label) assert.ok(body.includes(label));
        assert.ok(body.includes(VALID_BODY.hiringNeeds));
      }
    });
  }

  it('rejects unknown and non-string models before delivery', async () => {
    for (const hiringModel of ['discuss', 'constructor', '__proto__', '<b>', null, ['direct-hiring']]) {
      const handler = createInquiryPostHandler({
        env: VALID_ENV, sendEmail: async () => assert.fail('Unexpected delivery'),
      });
      assert.equal((await handler(makeRequest({ ...VALID_BODY, hiringModel }))).status, 400);
    }
  });
});
