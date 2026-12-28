import { Resend } from 'resend';
import { HIRING_MODELS, type InquirySubmission } from '../validation/inquiry';

export interface InquiryEmailConfig {
  configured: true;
  apiKey: string;
  from: string;
  to: string;
  allowedOrigins: string[];
}

export interface InquiryEmailUnconfigured {
  configured: false;
  allowedOrigins: string[];
}

export interface BuiltInquiryEmail {
  subject: string;
  html: string;
  text: string;
}

export interface SendInquiryEmailParams {
  config: InquiryEmailConfig;
  inquiry: InquirySubmission;
  submittedAt: Date;
  idempotencyKey?: string;
}

export type SendInquiryEmailResult =
  | { ok: true; id: string }
  | { ok: false; reason: 'provider_error' };

// Accepts "email@domain.com" or "Display Name <email@domain.com>".
const PLAIN_EMAIL_RE = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
const NAMED_EMAIL_RE = /^[^<>\r\n]+<\s*([^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)\s*>$/;

function isValidMailbox(value: string, allowDisplayName: boolean): boolean {
  if (!value || /[\r\n]/.test(value)) return false;
  if (PLAIN_EMAIL_RE.test(value)) return true;
  return allowDisplayName && NAMED_EMAIL_RE.test(value);
}

function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)
    .flatMap(entry => {
      try {
        const parsed = new URL(entry);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:'
          ? [parsed.origin]
          : [];
      } catch {
        return [];
      }
    });
}

export function getInquiryConfig(
  env: Record<string, string | undefined> = process.env
): InquiryEmailConfig | InquiryEmailUnconfigured {
  const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGIN);
  const apiKey = env.RESEND_API_KEY?.trim() ?? '';
  const from = env.INQUIRY_FROM?.trim() ?? '';
  const to = env.INQUIRY_TO?.trim() ?? '';

  if (
    !apiKey ||
    !isValidMailbox(from, true) ||
    !isValidMailbox(to, false)
  ) {
    return { configured: false, allowedOrigins };
  }

  return {
    configured: true,
    apiKey,
    from,
    to,
    allowedOrigins,
  };
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeHeaderLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

const submissionTime = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'UTC',
});

export function formatSubmissionTime(date: Date): string {
  return submissionTime.format(date).replace(/\s+/g, ' ') + ' UTC';
}

export function buildInquiryEmail(
  inquiry: InquirySubmission,
  submittedAt: Date
): BuiltInquiryEmail {
  const readableTimestamp = formatSubmissionTime(submittedAt);

  const safeEmail = escapeHtml(inquiry.workEmail);
  const safeRole = escapeHtml(inquiry.role);
  const safeNeeds = escapeHtml(inquiry.hiringNeeds).replace(/\r?\n/g, '<br>');
  const model = inquiry.hiringModel && HIRING_MODELS[inquiry.hiringModel];
  const safeTimestamp = escapeHtml(readableTimestamp);

  const subject = sanitizeHeaderLine(`Employer inquiry: ${inquiry.role}`);

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Centstone employer inquiry</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f6f4ef;font-family:Arial,Helvetica,sans-serif;color:#111616;line-height:1.55;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border-top:4px solid #a3083c;border-collapse:collapse;">
      <tr>
        <td style="padding:28px 32px 16px;">
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#184d55;">Centstone Services</p>
          <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:700;color:#111616;">New employer inquiry</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:0 32px 24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border-top:1px solid #d5d7d4;">
            <tr>
              <td style="padding:14px 16px 14px 0;width:150px;vertical-align:top;font-size:13px;font-weight:700;color:#444a4a;border-bottom:1px solid #e6e7e4;">Visitor email</td>
              <td style="padding:14px 0;vertical-align:top;font-size:15px;color:#111616;border-bottom:1px solid #e6e7e4;"><a href="mailto:${safeEmail}" style="color:#184d55;text-decoration:underline;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding:14px 16px 14px 0;width:150px;vertical-align:top;font-size:13px;font-weight:700;color:#444a4a;border-bottom:1px solid #e6e7e4;">Role to fill</td>
              <td style="padding:14px 0;vertical-align:top;font-size:15px;color:#111616;border-bottom:1px solid #e6e7e4;">${safeRole}</td>
            </tr>${model ? `
            <tr>
              <td style="padding:14px 16px 14px 0;width:150px;vertical-align:top;font-size:13px;font-weight:700;color:#444a4a;border-bottom:1px solid #e6e7e4;">Recommended hiring model</td>
              <td style="padding:14px 0;vertical-align:top;font-size:15px;color:#111616;border-bottom:1px solid #e6e7e4;">${escapeHtml(model)}</td>
            </tr>` : ''}
            <tr>
              <td style="padding:14px 16px 14px 0;width:150px;vertical-align:top;font-size:13px;font-weight:700;color:#444a4a;border-bottom:1px solid #e6e7e4;">Hiring requirements</td>
              <td style="padding:14px 0;vertical-align:top;font-size:15px;color:#111616;border-bottom:1px solid #e6e7e4;">${safeNeeds}</td>
            </tr>
            <tr>
              <td style="padding:14px 16px 14px 0;width:150px;vertical-align:top;font-size:13px;font-weight:700;color:#444a4a;">Submitted</td>
              <td style="padding:14px 0;vertical-align:top;font-size:14px;color:#444a4a;">${safeTimestamp}</td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px 24px;background-color:#f6f4ef;font-size:12px;color:#444a4a;">
          Reply directly to this email to reach the visitor at ${safeEmail}.
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    'Centstone Services — New employer inquiry',
    '',
    `Visitor email: ${inquiry.workEmail}`,
    `Role to fill: ${inquiry.role}`,
    ...(model ? [`Recommended hiring model: ${model}`] : []),
    '',
    'Hiring requirements:',
    inquiry.hiringNeeds,
    '',
    `Submitted: ${readableTimestamp}`,
  ].join('\n');

  return { subject, html, text };
}

export async function sendInquiryEmail({
  config,
  inquiry,
  submittedAt,
  idempotencyKey,
}: SendInquiryEmailParams): Promise<SendInquiryEmailResult> {
  const resend = new Resend(config.apiKey);
  const email = buildInquiryEmail(inquiry, submittedAt);

  try {
    const { data, error } = await resend.emails.send(
      {
        from: config.from,
        to: [config.to],
        replyTo: inquiry.workEmail,
        subject: email.subject,
        html: email.html,
        text: email.text,
      },
      idempotencyKey ? { idempotencyKey } : undefined
    );

    if (error || !data?.id) {
      return { ok: false, reason: 'provider_error' };
    }

    return { ok: true, id: data.id };
  } catch {
    return { ok: false, reason: 'provider_error' };
  }
}
