import { INDUSTRIES } from '../../content/industries';
import { validateInquiryField } from './inquiry';

export const MAX_RESUME_BYTES = 4 * 1024 * 1024;
export const resumeTypes = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const fields = ['name', 'email', 'phone', 'industry', 'role', 'consent'] as const;
export type Candidate = Record<typeof fields[number], string>;
export type ResumeErrors = Partial<Record<keyof Candidate | 'resume', string>>;

export function validateCandidate(values: Candidate): ResumeErrors {
  const errors: ResumeErrors = {};
  const singleLine = (s: string) => s.trim() && s.length <= 100 && !/[\x00-\x1f\x7f]/.test(s);
  if (!singleLine(values.name)) errors.name = 'Enter your full name.';
  const email = validateInquiryField('workEmail', values.email);
  if (email) errors.email = email;
  const phone = values.phone.trim();
  if (values.phone.length > 30 || (phone && (!/^[+()0-9 .-]+$/.test(phone) ||
      !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))))) {
    errors.phone = 'Enter a phone number with 7 to 15 digits.';
  }
  if (!INDUSTRIES.some(i => i.name === values.industry)) errors.industry = 'Choose an industry.';
  if (!singleLine(values.role)) errors.role = 'Enter your preferred role.';
  if (values.consent !== 'on') errors.consent = 'Check the box if you agree to be contacted.';
  return errors;
}

export function resumeFormat(file: File) {
  const extension = /\.([^.]+)$/.exec(file.name)?.[1].toLowerCase();
  if (extension !== 'pdf' && extension !== 'docx') return;
  if (file.type && file.type !== 'application/octet-stream' && file.type !== resumeTypes[extension]) return;
  return extension;
}

export function fileError(file: File) {
  if (!resumeFormat(file)) return 'Choose a PDF or DOCX file.';
  if (!file.size || file.size > MAX_RESUME_BYTES) return 'Choose a file between 1 byte and 4 MB.';
}

export function readCandidate(form: FormData): Candidate {
  const value = (key: keyof Candidate) => {
    const entry = form.get(key);
    return typeof entry === 'string' ? entry : '';
  };
  return {
    name: value('name'), email: value('email'), phone: value('phone'),
    industry: value('industry'), role: value('role'), consent: value('consent'),
  };
}
