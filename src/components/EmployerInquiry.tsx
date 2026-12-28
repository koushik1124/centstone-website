'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { CONTACT_INFO } from '@/content/site';
import {
  HIRING_MODELS,
  isHiringModel,
  type InquirySubmission,
  INQUIRY_LIMITS,
  normalizeInquiry,
  validateInquiry,
  type EmployerInquiryValues,
  type InquiryErrors,
  type InquiryField,
} from '@/lib/validation/inquiry';

const INITIAL_VALUES: EmployerInquiryValues = {
  workEmail: '',
  role: '',
  hiringNeeds: '',
};

const FIELD_IDS: Record<InquiryField, string> = {
  workEmail: 'inquiry-email',
  role: 'inquiry-role',
  hiringNeeds: 'inquiry-needs',
};

const FIELD_LABELS: Record<InquiryField, string> = {
  workEmail: 'Email address',
  role: 'Role to fill',
  hiringNeeds: 'Hiring needs',
};

function lengthHint(value: string, minimum: number) {
  const length = value.trim().length;
  if (!length) return 'Required';
  return length < minimum ? `${minimum}+ characters` : 'Check text';
}

function createAttemptKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `inq-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

const numberFormat = new Intl.NumberFormat('en-US');

type SubmissionStatus =
  | 'idle'
  | 'submitting'
  | 'success'
  | 'error'
  | 'unavailable'
  | 'rate_limited';

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
    >
      <path d="M2 12h19m-8-8 8 8-8 8" />
    </svg>
  );
}

export interface EmployerInquiryProps {
  /** Optional override used in isolated tests or custom integrations. */
  onSubmitInquiry?: (payload: InquirySubmission) => Promise<void>;
}

function Recommendation({ disabled, onRemove }: { disabled: boolean; onRemove: () => void }) {
  const path = usePathname();
  const models = useSearchParams().getAll('model');
  const model = models[0];
  if (path !== '/employers' || models.length !== 1 || !isHiringModel(model)) return null;

  function remove() {
    const url = new URL(window.location.href);
    url.searchParams.delete('model');
    window.history.replaceState(null, '', url);
    onRemove();
    document.getElementById('inquiry-email')?.focus({ preventScroll: true });
  }

  return (
    <div className="inquiry-model">
      <input type="hidden" name="hiringModel" value={model} />
      <p>Recommended hiring model<strong>{HIRING_MODELS[model]}</strong></p>
      <button type="button" disabled={disabled} onClick={remove}
        aria-label="Remove recommended hiring model">Remove</button>
    </div>
  );
}

interface InquiryApiPayload {
  ok?: boolean;
  code?: string;
  error?: string;
  fields?: InquiryErrors;
}

export default function EmployerInquiry({
  onSubmitInquiry,
}: EmployerInquiryProps = {}) {
  const [values, setValues] = useState<EmployerInquiryValues>(INITIAL_VALUES);
  const [website, setWebsite] = useState('');
  // Blurring a field can happen between pointer down and click. Wait for
  // native submit, then keep feedback in sync as the user makes corrections.
  const [attempted, setAttempted] = useState(false);
  const [serverErrors, setServerErrors] = useState<InquiryErrors>({});
  const clientErrors: InquiryErrors = attempted ? validateInquiry(values) : {};
  const errors: InquiryErrors = { ...serverErrors, ...clientErrors };
  const [status, setStatus] = useState<SubmissionStatus>('idle');
  const [rateLimitMessage, setRateLimitMessage] = useState('');

  const inFlightRef = useRef(false);
  const attemptKeyRef = useRef<string | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // Wait for React to commit the result before focusing its live region.
  useEffect(() => {
    if (status !== 'idle' && status !== 'submitting') statusRef.current?.focus();
  }, [status]);

  const errorEntries = (
    ['workEmail', 'role', 'hiringNeeds'] as InquiryField[]
  ).filter(field => Boolean(errors[field]));

  function handleChange(field: InquiryField, nextValue: string) {
    setValues(prev => ({ ...prev, [field]: nextValue }));
    attemptKeyRef.current = null;
    if (serverErrors[field]) {
      setServerErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (status !== 'idle' && status !== 'submitting') {
      setStatus('idle');
      setRateLimitMessage('');
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlightRef.current || status === 'submitting') return;

    setAttempted(true);
    setServerErrors({});
    if (Object.keys(validateInquiry(values)).length > 0) {
      setStatus('idle');
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const model = new FormData(event.currentTarget).get('hiringModel');
    const normalized: InquirySubmission = normalizeInquiry(values);
    if (isHiringModel(model)) normalized.hiringModel = model;
    inFlightRef.current = true;
    setStatus('submitting');
    setRateLimitMessage('');

    try {
      if (onSubmitInquiry) {
        await onSubmitInquiry(normalized);
        setValues(INITIAL_VALUES);
        setWebsite('');
        setAttempted(false);
        attemptKeyRef.current = null;
        setStatus('success');
        return;
      }

      if (!attemptKeyRef.current) {
        attemptKeyRef.current = createAttemptKey();
      }

      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': attemptKeyRef.current,
        },
        body: JSON.stringify({
          ...normalized,
          website,
        }),
      });

      let payload: InquiryApiPayload = {};
      try {
        payload = (await response.json()) as InquiryApiPayload;
      } catch {
        payload = {};
      }

      if (response.ok && payload.ok === true) {
        setValues(INITIAL_VALUES);
        setWebsite('');
        setAttempted(false);
        setServerErrors({});
        attemptKeyRef.current = null;
        setStatus('success');
        return;
      }

      if (response.status === 400 && payload.fields) {
        setServerErrors(payload.fields);
        setStatus('idle');
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }

      if (response.status === 503 || payload.code === 'unavailable') {
        setStatus('unavailable');
        return;
      }

      if (response.status === 429 || payload.code === 'rate_limited') {
        setRateLimitMessage(
          payload.error ||
            'Too many inquiry attempts. Please wait a few minutes and try again, or contact us directly.'
        );
        setStatus('rate_limited');
        return;
      }

      setStatus('error');
    } catch {
      setStatus('error');
    } finally {
      inFlightRef.current = false;
    }
  }

  return (
    <section
      id="inquiry"
      className="frame inquiry"
      aria-labelledby="inquiry-title"
    >
      <div className="inquiry-intro">
        <h2 id="inquiry-title">Tell us who you need.</h2>
        <p className="inquiry-lead">
          Tell us about the role, the skills you&apos;re looking for and when you need someone to start.
        </p>
        <p className="inquiry-lead">
          To reach us now, email{' '}
          <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a> or call{' '}
          <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>.
        </p>
      </div>

      <form
        className="inquiry-form"
        noValidate
        onSubmit={handleSubmit}
        aria-describedby="inquiry-form-note"
        aria-busy={status === 'submitting'}
      >
        <p id="inquiry-form-note" className="sr-only">
          All three fields are required.
        </p>

        <Suspense fallback={null}>
          <Recommendation disabled={status === 'submitting'} onRemove={() => {
            attemptKeyRef.current = null;
          }} />
        </Suspense>

        {/* Honeypot field hidden from human visitors and assistive tech. */}
        <div className="inquiry-hp" aria-hidden="true">
          <label htmlFor="inquiry-website">Website</label>
          <input
            id="inquiry-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={event => setWebsite(event.target.value)}
          />
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="inquiry-email">Email address</label>
            {errors.workEmail && (
              <span className="field-error" aria-hidden="true">
                {values.workEmail.trim() ? 'Invalid email' : 'Required'}
              </span>
            )}
          </div>
          <input
            id="inquiry-email"
            name="workEmail"
            type="text"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={INQUIRY_LIMITS.emailMax}
            placeholder="Enter your email address"
            required
            disabled={status === 'submitting'}
            value={values.workEmail}
            aria-invalid={Boolean(errors.workEmail)}
            aria-describedby={
              errors.workEmail ? 'inquiry-email-error' : undefined
            }
            onChange={event => handleChange('workEmail', event.target.value)}
          />
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="inquiry-role">Role to fill</label>
            {errors.role && (
              <span className="field-error" aria-hidden="true">
                {lengthHint(values.role, INQUIRY_LIMITS.roleMin)}
              </span>
            )}
          </div>
          <input
            id="inquiry-role"
            name="role"
            type="text"
            autoComplete="off"
            minLength={INQUIRY_LIMITS.roleMin}
            maxLength={INQUIRY_LIMITS.roleMax}
            placeholder="e.g. Registered Nurse"
            required
            disabled={status === 'submitting'}
            value={values.role}
            aria-invalid={Boolean(errors.role)}
            aria-describedby={errors.role ? 'inquiry-role-error' : undefined}
            onChange={event => handleChange('role', event.target.value)}
          />
        </div>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="inquiry-needs">Hiring needs</label>
            {errors.hiringNeeds && (
              <span className="field-error" aria-hidden="true">
                {lengthHint(values.hiringNeeds, INQUIRY_LIMITS.needsMin)}
              </span>
            )}
            <span className="field-count" aria-live="polite">
              {numberFormat.format(values.hiringNeeds.length)} /{' '}
              {numberFormat.format(INQUIRY_LIMITS.needsMax)}
            </span>
          </div>
          <textarea
            id="inquiry-needs"
            name="hiringNeeds"
            rows={4}
            minLength={INQUIRY_LIMITS.needsMin}
            maxLength={INQUIRY_LIMITS.needsMax}
            placeholder="Include the location, schedule, key skills and start date."
            required
            disabled={status === 'submitting'}
            value={values.hiringNeeds}
            aria-invalid={Boolean(errors.hiringNeeds)}
            aria-describedby={
              errors.hiringNeeds
                ? 'inquiry-needs-hint inquiry-needs-error'
                : 'inquiry-needs-hint'
            }
            onChange={event => handleChange('hiringNeeds', event.target.value)}
          />
          <p id="inquiry-needs-hint" className="field-hint">
            Omit resumes and private information.
          </p>
        </div>

        <div className="inquiry-actions">
          <button
            type="submit"
            className="button primary inquiry-submit"
            disabled={status === 'submitting'}
          >
            <span
              className="inquiry-submit-label"
              aria-hidden={status === 'submitting'}
              data-hidden={status === 'submitting' || undefined}
            >
              Send inquiry <Arrow />
            </span>
            <span
              className="inquiry-submit-label"
              aria-hidden={status !== 'submitting'}
              data-hidden={status !== 'submitting' || undefined}
            >
              Sending...
            </span>
          </button>
        </div>

        {errorEntries.length > 0 && (
          <div
            ref={summaryRef}
            className="inquiry-summary"
            role="alert"
            tabIndex={-1}
          >
            <p className="inquiry-summary-title">
              Check the {errorEntries.length === 1 ? 'field' : 'fields'}{' '}
              before continuing:
            </p>
            <ul>
              {errorEntries.map(field => (
                <li key={field}>
                  <a href={`#${FIELD_IDS[field]}`}>
                    {FIELD_LABELS[field]}:{' '}
                    <span id={`${FIELD_IDS[field]}-error`}>{errors[field]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {status === 'success' && (
          <div
            ref={statusRef}
            className="inquiry-status inquiry-status-success"
            role="status"
            aria-live="polite"
            tabIndex={-1}
          >
            <strong>Inquiry received</strong>
            <p>
              Thank you for sharing your hiring requirements. Our team will be in touch.
            </p>
          </div>
        )}

        {status === 'error' && (
          <div
            ref={statusRef}
            className="inquiry-status inquiry-status-error"
            role="alert"
            aria-live="assertive"
            tabIndex={-1}
          >
            <strong>Submission failed</strong>
            <p>
              We couldn&apos;t send your inquiry. Please try again or contact us
              directly at <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a>{' '}
              or <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>.
            </p>
          </div>
        )}

        {status === 'unavailable' && (
          <div
            ref={statusRef}
            className="inquiry-status"
            role="status"
            aria-live="polite"
            tabIndex={-1}
          >
            <strong>Online inquiries are unavailable.</strong>
            <p>
              No message was sent. Please email{' '}
              <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a> or call{' '}
              <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>.
            </p>
          </div>
        )}

        {status === 'rate_limited' && (
          <div
            ref={statusRef}
            className="inquiry-status inquiry-status-error"
            role="alert"
            aria-live="assertive"
            tabIndex={-1}
          >
            <strong>Please wait before trying again.</strong>
            <p>
              {rateLimitMessage} You can also reach us at{' '}
              <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a> or{' '}
              <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>.
            </p>
          </div>
        )}
      </form>
    </section>
  );
}
