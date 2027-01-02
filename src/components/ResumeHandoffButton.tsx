'use client';

import { createContext, useContext, useId, useRef, useState } from 'react';
import { fileError, readCandidate, resumeFormat, validateCandidate, type ResumeErrors } from '@/lib/validation/resume';
import { INDUSTRY_LINKS } from '@/content/site';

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

type Phase = 'idle' | 'pending' | 'success' | 'failure';

type ResumeInterest = { role: string; industry: string };

function ResumeForm({ phase, setPhase, interest }: {
  phase: Phase;
  setPhase: (phase: Phase) => void;
  interest?: ResumeInterest;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const busy = useRef(false);
  const attempt = useRef('');
  const [selection, setSelection] = useState<File>();
  const [errors, setErrors] = useState<ResumeErrors>({});
  const pending = phase === 'pending';
  const [failure, setFailure] = useState('');

  function resetAttempt() {
    attempt.current = '';
    setPhase('idle');
    setFailure('');
  }

  function select(files: FileList) {
    if (busy.current || !files.length) return;
    const file = files[0];
    const error = files.length !== 1 ? 'Choose one resume.' : fileError(file);
    // Keep the File in state for both picker and drop, including retries.
    if (input.current) input.current.value = '';
    resetAttempt();
    setSelection(error ? undefined : file);
    setErrors(previous => ({ ...previous, resume: error }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const body = new FormData(form);
    const next = validateCandidate(readCandidate(body));
    if (!selection) next.resume = errors.resume || 'Choose a resume.';
    setErrors(next);
    setFailure('');
    const first = Object.keys(next)[0];
    if (first || !selection) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[data-field="' + first + '"]')?.focus());
      return;
    }

    busy.current = true;
    setPhase('pending');
    body.set('resume', selection);
    const failed = "We couldn't submit your resume. Please try again.";
    try {
      const header = await selection.slice(0, 5).text();
      if (resumeFormat(selection) === 'pdf' ? header !== '%PDF-' : !header.startsWith('PK\x03\x04')) {
        setPhase('failure');
        setErrors({ resume: 'Choose a valid PDF or DOCX file up to 4 MB.' });
        requestAnimationFrame(() => input.current?.focus());
        return;
      }
      attempt.current ||= crypto.randomUUID();
      const response = await fetch('/api/resumes', {
        method: 'POST', body, headers: { 'Idempotency-Key': attempt.current },
      });
      const result = await response.json();
      if (response.ok && result.ok === true) {
        form.reset();
        setSelection(undefined);
        setPhase('success');
        return;
      }
      if (result.code === 'invalid_file' || result.code === 'too_large') {
        setPhase('failure');
        setErrors({ resume: 'Choose a valid PDF or DOCX file up to 4 MB.' });
        requestAnimationFrame(() => input.current?.focus());
        return;
      }
      setFailure(response.status === 503 ? 'Online submission is currently unavailable.'
        : response.status === 429 ? 'Please wait a few minutes before trying again.' : failed);
    } catch {
      setFailure(failed);
    } finally {
      busy.current = false;
    }
    setPhase('failure');
    requestAnimationFrame(() => status.current?.focus());
  }

  function attributes(key: keyof ResumeErrors) {
    return {
      'data-field': key,
      name: key,
      disabled: pending,
      required: key !== 'phone',
      'aria-invalid': Boolean(errors[key]),
      'aria-describedby': errors[key] ? id + key : undefined,
      onInput: () => {
        setErrors(old => ({ ...old, [key]: undefined }));
      },
    };
  }

  function error(key: keyof ResumeErrors) {
    return errors[key] && <span className="field-error" role="alert" id={id + key}>{errors[key]}</span>;
  }

  return (
    <>
      <span className="sr-only" role="status">{pending ? 'Submitting...' : ''}</span>
      <form method="dialog" autoComplete="off" noValidate onSubmit={submit} onInput={resetAttempt}
        className="resume-form" aria-busy={pending} onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); select(e.dataTransfer.files); }}>
        <input type="text" name="website" className="inquiry-hp" tabIndex={-1}
          aria-hidden="true" autoComplete="off" />
        <label>Full name<input {...attributes('name')} maxLength={100} />{error('name')}</label>
        <label>Email address<input {...attributes('email')} inputMode="email" maxLength={254} />{error('email')}</label>
        <label>Phone number (optional)<input {...attributes('phone')} type="tel" maxLength={30} />{error('phone')}</label>
        <label>Industry of interest
          <select {...attributes('industry')} defaultValue={interest?.industry ?? ''}>
            <option value="">Select an industry</option>
            {INDUSTRY_LINKS.map(({label}) => <option key={label}>{label}</option>)}
          </select>
          {error('industry')}
        </label>
        <label className="wide">Preferred role<input {...attributes('role')} defaultValue={interest?.role} maxLength={100} />{error('role')}</label>
        <div className="wide">
          <label className="file-area">
            <input ref={input} className="sr-only" type="file" accept=".pdf,.docx"
              {...attributes('resume')} required={!selection}
              onChange={event => { if (event.target.files) select(event.target.files); }} />
            <strong>{selection ? 'Replace resume' : 'Choose resume'}</strong> or drop it here · PDF or DOCX up to 4 MB
          </label>
          <div role="status" className="file-info">
            {selection && <>
              <span>{selection.name} · {selection.size.toLocaleString('en-US')} bytes</span>
              <button type="button" disabled={pending} onClick={() => {
                resetAttempt();
                setSelection(undefined);
                input.current?.focus();
              }}>Remove</button>
            </>}
          </div>
          {error('resume')}
        </div>
        <div className="wide">
          <label className="consent"><input type="checkbox" {...attributes('consent')} />
            I agree to hear from Centstone about jobs.
          </label>
          {error('consent')}
        </div>
        <button className="button primary wide inquiry-submit" type="submit" disabled={pending}>
          <span className="inquiry-submit-label" data-hidden={pending || undefined} aria-hidden={pending}>
            Submit Resume <Arrow />
          </span>
          <span className="inquiry-submit-label" data-hidden={!pending || undefined} aria-hidden={!pending}>
            Submitting...
          </span>
        </button>
        <p className="wide">Your details and resume will be emailed to our recruitment team.</p>
        {failure && <p className="wide field-error" ref={status} role="alert" tabIndex={-1}>{failure}</p>}
      </form>
    </>
  );
}

export interface ResumeHandoffButtonProps {
  interest?: ResumeInterest;
  label?: string;
  variant?: 'primary' | 'secondary' | 'outline-dark';
  className?: string;
}

export default function ResumeHandoffButton({
  interest,
  label = 'Submit Resume',
  variant = 'secondary',
  className,
}: ResumeHandoffButtonProps) {
  const { openDialog, activeId, phase } = useContext(ResumeContext)!;
  const id = useId();
  return (
    <button
      type="button"
      className={['button', variant, className].filter(Boolean).join(' ')}
      data-resume-trigger=""
      aria-haspopup="dialog"
      aria-expanded={activeId === id}
      onClick={event => openDialog(event.currentTarget, id, interest)}
    >
      {phase === 'pending' ? 'Submitting...' : phase === 'success' ? 'Resume submitted'
        : phase === 'failure' ? 'Review submission' : label} <Arrow />
    </button>
  );
}

const ResumeContext = createContext<{
  openDialog: (trigger: HTMLButtonElement, id: string, interest?: ResumeInterest) => void;
  activeId: string | null;
  phase: Phase;
} | null>(null);

// One form survives dismissal during a request and navigation between entry points.
export function ResumeProvider({ children }: { children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [interest, setInterest] = useState<ResumeInterest>();
  const success = phase === 'success';
  const heading = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const descId = useId();

  function openDialog(trigger: HTMLButtonElement, id: string, defaults?: ResumeInterest) {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    // Reopening an in-flight submission or retry must keep the original draft.
    if (phase === 'idle') setInterest(defaults);
    triggerRef.current = trigger;
    setActiveId(id);
    dialog.showModal();
    const feedback = dialog.querySelector<HTMLElement>('[role="alert"]');
    const target = feedback ?? heading.current;
    target?.focus();
    target?.scrollIntoView({ block: 'nearest' });
  }

  function closeDialog() {
    dialogRef.current?.close();
    setActiveId(null);
    if (phase !== 'pending') setPhase('idle');
    triggerRef.current?.focus();
    triggerRef.current = null;
  }

  function updatePhase(next: Phase) {
    setPhase(next);
    if (next === 'success') requestAnimationFrame(() => {
      if (dialogRef.current?.open) heading.current?.focus();
    });
  }

  return (
    <ResumeContext.Provider value={{ openDialog, activeId, phase }}>
      {children}
      <span className="sr-only" role="status" aria-atomic="true">
        {!activeId && (success ? 'Resume submitted successfully.'
          : phase === 'failure' ? 'Resume submission failed. Open Review submission to retry.' : '')}
      </span>

      <dialog
        ref={dialogRef}
        className="resume-dialog"
        aria-labelledby={headingId}
        aria-describedby={descId}
        onCancel={event => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
      >
        <div className="resume-dialog-panel">
          <div className="resume-dialog-header">
            <h3 id={headingId} ref={heading} tabIndex={-1}>
              {success ? 'Resume submitted successfully' : phase === 'pending' ? 'Submitting...' : 'Submit Resume'}
            </h3>
            <button
              type="button"
              className="resume-dialog-close"
              aria-label="Close resume dialog"
              onClick={closeDialog}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <p id={descId} role={success ? 'status' : undefined}>
            {success
              ? 'Thank you for sharing your resume. Our recruitment team will contact you if a suitable opportunity arises.'
              : interest
                ? 'Share your resume for recruitment consideration. This does not submit a formal job application.'
                : 'Share your resume with our recruitment team for consideration for current and future opportunities.'}
          </p>
          {success ? (
            <button className="button primary" type="button" onClick={closeDialog}>Done</button>
          ) : (activeId || phase !== 'idle') && (
            <ResumeForm phase={phase} setPhase={updatePhase} interest={interest} />
          )}
        </div>
      </dialog>
    </ResumeContext.Provider>
  );
}
