import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { describe, it } from 'node:test';
import { crc32, deflateRawSync } from 'node:zlib';

registerHooks({
  resolve(id, context, next) {
    const local = context.parentURL?.endsWith('.ts') && id.startsWith('.') && !id.endsWith('.ts');
    return next(local ? id + '.ts' : id, context);
  },
});

const { createResumePostHandler } = await import('../../src/lib/server/resume-handler.ts');
const { buildResumeEmail } = await import('../../src/lib/server/resume-email.ts');
const { readCandidate } = await import('../../src/lib/validation/resume.ts');
const { createRateLimiter } = await import('../../src/lib/server/inquiry-handler.ts');

const origin = 'http://localhost:3010';
const env = {
  ALLOWED_ORIGIN: ' http://127.0.0.1:3010/, http://localhost:3010 ',
  RESEND_API_KEY: 'mock-only',
  INQUIRY_FROM: 'Test <from@example.com>',
  INQUIRY_TO: 'employers@example.com',
  RESUME_TO: 'resumes@example.com',
};
const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\nxref\n0 2\n0000000000 65535 f \n0000000009 00000 n \ntrailer\n<< /Root 1 0 R /Size 2 >>\nstartxref\n45\n%%EOF\n');

// Build tiny in-memory ZIP fixtures with real deflate streams and checksums.
function zip(entries) {
  const local = [], directory = [];
  let offset = 0;
  for (const [path, text] of entries) {
    const name = Buffer.from(path);
    const data = Buffer.from(text);
    const compressed = deflateRawSync(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(8, 8);
    head.writeUInt32LE(crc32(data), 14);
    head.writeUInt32LE(compressed.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26);
    local.push(head, name, compressed);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50);
    head.copy(central, 6, 4);
    central.writeUInt32LE(offset, 42);
    directory.push(central, name);
    offset += head.length + name.length + compressed.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(Buffer.concat(directory).length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...directory, end]);
}

const parts = [
  ['[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
  ['_rels/.rels', '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Sample</w:t></w:r></w:p></w:body></w:document>'],
];
const docx = zip(parts);
function form(name = 'sample.pdf', bytes = pdf) {
  const f = new FormData();
  for (const [key, value] of Object.entries({
    name: 'Sample <Candidate>', role: 'Design & QA', email: 'test@example.com',
    industry: 'Healthcare', consent: 'on', website: '',
  })) f.set(key, value);
  f.set('resume', new File([bytes], name));
  return f;
}

function request(body = form(), source = origin) {
  return new Request(origin + '/api/resumes', {
    method: 'POST', body, headers: { origin: source, 'idempotency-key': 'mock-attempt' },
  });
}

function handler(sendEmail = async () => false, config = env) {
  return createResumePostHandler({ env: config, sendEmail });
}

describe('POST /api/resumes', () => {
  it('shows one readable UTC timestamp in each resume email format', () => {
    const email = buildResumeEmail({
      config: { from: env.INQUIRY_FROM, to: env.RESUME_TO },
      candidate: readCandidate(form()),
      attachment: { filename: 'resume.pdf', content: pdf },
      submittedAt: new Date('2026-12-27T13:54:00+05:30'),
    });
    for (const body of [email.html, email.text]) {
      assert.match(body, /December 27, 2026 at 8:24 AM UTC/);
      assert.doesNotMatch(body, /2026-12-27T/);
    }
  });

  for (const [ext, bytes] of [['pdf', pdf], ['docx', docx]]) {
    it('sends intact ' + ext + ' through a mocked Resend transport', async t => {
      const send = t.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'mock' }));
      const post = createResumePostHandler({ env });
      const response = await post(request(form('unsafe <file>.' + ext, bytes)));
      assert.equal(response.status, 200);
      assert.equal(send.mock.callCount(), 1);
      const [, options] = send.mock.calls[0].arguments;
      const body = JSON.parse(options.body);
      assert.deepEqual(body.to, [env.RESUME_TO]);
      assert.equal(body.reply_to, 'test@example.com');
      assert.equal(body.subject, 'New resume submission — Design & QA');
      assert.match(body.html, /Sample &lt;Candidate&gt;/);
      assert.match(body.html, /Design &amp; QA/);
      assert.match(body.text, /Healthcare/);
      assert.doesNotMatch(body.text, /Phone number/);
      assert.equal(body.attachments.length, 1);
      assert.equal(body.attachments[0].filename, 'resume.' + ext);
      assert.deepEqual(Buffer.from(body.attachments[0].content, 'base64'), bytes);
      assert.match(new Headers(options.headers).get('idempotency-key'), /^resume\//);
    });
  }

  it('rejects missing fields, invalid values, honeypot and recipient overrides', async () => {
    for (const key of ['name','email','industry','role','consent','resume']) {
      const data = form();
      data.delete(key);
      assert.equal((await handler()(request(data))).status, 400, key);
    }
    for (const [key, value] of Object.entries({
      email: 'bad@@example.com', phone: '123', consent: 'false', industry: 'Other',
      name: 'A'.repeat(101), role: 'Test\nBcc: test', website: 'spam', to: 'other@example.com',
    })) {
      const data = form();
      data.set(key, value);
      assert.equal((await handler()(request(data))).status, 400, key);
    }
    const data = form();
    data.append('resume', data.get('resume'));
    assert.equal((await handler()(request(data))).status, 400);
  });

  it('rejects malformed, disguised, empty, oversized and macro-enabled files', async () => {
    for (const [name, bytes] of [
      ['a.pdf', Buffer.alloc(0)], ['a.pdf', Buffer.alloc(4194305)], ['a.doc', pdf],
      ['a.pdf', docx], ['a.pdf', '%PDF-fake'], ['a.docx', pdf], ['a.docx', docx.subarray(0, 70)],
      ['a.docx', zip(parts.slice(1))], ['a.docm', docx],
      ['a.docx', zip([...parts, ['word/vbaProject.bin', 'mock']])],
      ['a.docx', zip([...parts, ['bad.xml', '<bad>']])],
      ['a.docx', zip([...parts, ['word/extra', 'a'.repeat(200000)]])],
    ]) assert.equal((await handler()(request(form(name, bytes)))).status, 400, name);
  });

  it('bounds actual multipart bytes and rejects invalid bodies and origins', async () => {
    const oversized = request(form('a.pdf', Buffer.alloc(4300000)));
    // Use wire bytes to exercise streaming without Node's FormData producer
    // trying to enqueue another part after the receiver cancels the stream.
    const wire = await oversized.arrayBuffer();
    for (const length of [undefined, String(wire.byteLength)]) {
      const upload = request(wire);
      upload.headers.set('content-type', oversized.headers.get('content-type'));
      if (length) upload.headers.set('content-length', length);
      assert.equal((await handler()(upload)).status, 413);
    }
    assert.equal((await handler()(request('text'))).status, 415);
    const bad = request('broken');
    bad.headers.set('content-type', 'multipart/form-data; boundary=abc');
    assert.equal((await handler()(bad)).status, 400);
    for (const source of ['https://untrusted.invalid', 'http://localhost:3000', 'null', '']) {
      assert.equal((await handler()(request(form(), source))).status, 403);
    }
  });

  it('limits requests independently and never falls back to INQUIRY_TO', async () => {
    const post = createResumePostHandler({
      env: { ...env, RESUME_TO: '' }, rateLimiter: createRateLimiter({ maxRequests: 1 }),
      sendEmail: async () => false,
    });
    assert.equal((await post(request())).status, 503);
    assert.equal((await post(request())).status, 429);
  });

  it('handles provider failure and retries without duplicate deliveries', async () => {
    const messages = [];
    const post = handler(async message => {
      messages.push(message);
      if (messages.length === 1) throw new Error('synthetic failure');
      return true;
    });
    assert.equal((await post(request())).status, 502);
    assert.equal((await post(request())).status, 200);
    assert.equal((await post(request())).status, 200);
    assert.equal(messages.length, 2);
    assert.deepEqual(messages[0], messages[1]);
  });

  it('prevents parallel delivery', async () => {
    const { promise, resolve } = Promise.withResolvers();
    const started = Promise.withResolvers();
    const post = handler(async () => { started.resolve(); return promise; });
    const first = post(request());
    await started.promise;
    assert.equal((await post(request())).status, 409);
    resolve(true);
    assert.equal((await first).status, 200);
  });
});
