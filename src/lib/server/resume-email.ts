import { Resend } from 'resend';
import type { Candidate } from '../validation/resume';
import { escapeHtml, formatSubmissionTime, getInquiryConfig, type InquiryEmailConfig } from './inquiry-email';
import type { validateAttachment } from './resume-file';

export function getResumeConfig(env: Record<string, string | undefined>) {
  // Reuse the mailbox and origin checks, never the inquiry recipient.
  return getInquiryConfig({
    RESEND_API_KEY: env.RESEND_API_KEY,
    INQUIRY_FROM: env.INQUIRY_FROM,
    INQUIRY_TO: env.RESUME_TO,
    ALLOWED_ORIGIN: env.ALLOWED_ORIGIN,
  });
}

interface ResumeMessage {
  config: InquiryEmailConfig;
  candidate: Candidate;
  attachment: NonNullable<Awaited<ReturnType<typeof validateAttachment>>>;
  submittedAt: Date;
  key: string;
}

export function buildResumeEmail({ config, candidate, attachment, submittedAt }: ResumeMessage) {
  const rows = [
    ['Candidate', candidate.name.trim()],
    ['Email address', candidate.email],
    ['Phone number', candidate.phone.trim()],
    ['Industry of interest', candidate.industry],
    ['Preferred role', candidate.role.trim()],
    ['Submitted', formatSubmissionTime(submittedAt)],
  ].filter(([, value]) => value);

  const html = `<!doctype html>
<html lang="en"><body style="margin:0;padding:24px;background:#f6f4ef;color:#111616;font:15px Arial,sans-serif">
  <div style="max-width:600px;margin:auto;background:white;border-top:4px solid #a3083c;padding:28px">
    <strong style="color:#184d55;font-size:12px;letter-spacing:1px">CENTSTONE SERVICES</strong>
    <h1 style="font-size:24px">New resume submission</h1>
    <table style="width:100%;text-align:left;border-collapse:collapse">
      ${rows.map(([label, value]) => `<tr>
        <th scope="row" style="padding:14px 8px 14px 0;border-bottom:1px solid #d5d7d4;color:#444a4a">${label}</th>
        <td style="padding:14px 0;border-bottom:1px solid #d5d7d4">${escapeHtml(value)}</td>
      </tr>`).join('')}
    </table>
    <p style="color:#184d55">Resume attached. Reply to this email to contact the candidate.</p>
  </div>
</body></html>`;
  return {
    from: config.from,
    to: [config.to],
    replyTo: candidate.email,
    subject: 'New resume submission — ' + candidate.role.trim(),
    html,
    text: ['Centstone Services — New resume submission', '',
      ...rows.map(([label, value]) => label + ': ' + value), '',
      'Resume attached. Reply to this email to contact the candidate.'].join('\n'),
    attachments: [attachment],
  };
}

export async function sendResumeEmail(message: ResumeMessage) {
  const resend = new Resend(message.config.apiKey);
  const { data, error } = await resend.emails.send(buildResumeEmail(message), {
    idempotencyKey: message.key,
  });
  return !error && Boolean(data?.id);
}
