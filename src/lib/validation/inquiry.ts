export const INQUIRY_LIMITS = {
  emailMax: 254,
  roleMin: 2,
  roleMax: 100,
  needsMin: 10,
  needsMax: 1500,
} as const;

export const HIRING_MODELS = {
  'contract-hiring': 'Contract Hiring',
  'contract-to-direct-hiring': 'Contract to Direct Hiring',
  'direct-hiring': 'Direct Hiring',
} as const;

export type HiringModel = keyof typeof HIRING_MODELS;

export function isHiringModel(value: unknown): value is HiringModel {
  return typeof value === 'string' && Object.hasOwn(HIRING_MODELS, value);
}

export interface EmployerInquiryValues {
  workEmail: string;
  role: string;
  hiringNeeds: string;
}

export type InquirySubmission = EmployerInquiryValues & { hiringModel?: HiringModel };

export type InquiryField = keyof EmployerInquiryValues;

export type InquiryErrors = Partial<Record<InquiryField, string>>;

// Check common mailbox syntax only. No provider or delivery checks.
const EMAIL_PATTERN = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const CONTROL_CHARS_SINGLE_LINE = /[\u0000-\u001F\u007F]/;
const CONTROL_CHARS_MULTI_LINE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export function validateInquiryField(
  field: InquiryField,
  rawValue: string
): string | undefined {
  const value = rawValue.trim();

  if (field === 'workEmail') {
    if (!value) {
      return 'Enter your email address.';
    }
    if (CONTROL_CHARS_SINGLE_LINE.test(rawValue) || /[\r\n]/.test(rawValue)) {
      return 'Enter a single valid email address without line breaks.';
    }
    if (value.length > INQUIRY_LIMITS.emailMax) {
      return `Use ${INQUIRY_LIMITS.emailMax} characters or fewer for your email address.`;
    }
    if (rawValue !== value || value.indexOf('@') > 64 || !EMAIL_PATTERN.test(value)) {
      return 'Enter a valid email address, such as name@example.com.';
    }
    return undefined;
  }

  if (field === 'role') {
    if (!value) {
      return 'Enter the role you need to fill.';
    }
    if (CONTROL_CHARS_SINGLE_LINE.test(rawValue)) {
      return 'Retype the job title without tabs or line breaks.';
    }
    if (value.length < INQUIRY_LIMITS.roleMin) {
      return `Enter at least ${INQUIRY_LIMITS.roleMin} characters for the role.`;
    }
    if (value.length > INQUIRY_LIMITS.roleMax) {
      return `Use ${INQUIRY_LIMITS.roleMax} characters or fewer for the role.`;
    }
    return undefined;
  }

  if (!value) {
    return 'Tell us what you need the new hire to do.';
  }
  if (CONTROL_CHARS_MULTI_LINE.test(rawValue)) {
    return 'Retype your description without special formatting.';
  }
  if (value.length < INQUIRY_LIMITS.needsMin) {
    return `Enter at least ${INQUIRY_LIMITS.needsMin} characters about the job.`;
  }
  if (value.length > INQUIRY_LIMITS.needsMax) {
    return `Keep your description to ${INQUIRY_LIMITS.needsMax.toLocaleString('en-US')} characters or fewer.`;
  }
  return undefined;
}

export function validateInquiry(values: EmployerInquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};
  const fields: InquiryField[] = ['workEmail', 'role', 'hiringNeeds'];

  for (const field of fields) {
    const error = validateInquiryField(field, values[field]);
    if (error) errors[field] = error;
  }

  return errors;
}

export function normalizeInquiry(
  values: EmployerInquiryValues
): EmployerInquiryValues {
  return {
    workEmail: values.workEmail.trim(),
    role: values.role.trim(),
    hiringNeeds: values.hiringNeeds.trim(),
  };
}
