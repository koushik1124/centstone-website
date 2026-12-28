import { INDUSTRIES } from '@/content/industries';

export const CONTACT_INFO = {
  email: 'hr@centstone.com',
  emailHref: 'mailto:hr@centstone.com',
  phone: '(332) 255-7171',
  phoneHref: 'tel:(332)%20255-7171',
} as const;

export const HIRING_STEPS = [
  {
    number: '01',
    title: 'Describe the job',
    description:
      'Tell us what the work involves, where it’s based and when you need help.',
  },
  {
    number: '02',
    title: 'Meet candidates',
    description:
      'Review the people we recommend and interview those you’d like to meet.',
  },
  {
    number: '03',
    title: 'Choose your hire',
    description:
      'Decide who to bring on board and agree on a start date.',
  },
] as const;

export const SERVICE_LINKS = [
  { label: 'Services overview', href: '/services' },
  { label: 'Contract Hiring', href: '/services/contract-hiring' },
  {
    label: 'Contract to Direct Hiring',
    href: '/services/contract-to-direct-hiring',
  },
  { label: 'Direct Hiring', href: '/services/direct-hiring' },
] as const;

export const INDUSTRY_LINKS = INDUSTRIES.map(industry => ({
  label: industry.name,
  href: industry.href,
}));

// Verified verbatim from public contact and footer audit evidence (25 December 2026).
// Note: Public highway at 16192, Lewes, DE 19958 is spelled "Coastal Hwy" in public records;
// retaining audited "Costal Hwy" string pending official owner confirmation.
export const OFFICE_LOCATIONS = [
  {
    id: 'headquarters',
    label: 'Corporate Headquarters',
    region: 'Hazlet, New Jersey',
    address: '3400 State Route 35, Suite 9B, Hazlet, New Jersey, 07730',
  },
  {
    id: 'new-york',
    label: 'New York',
    region: 'New York, NY',
    address: '211 East 43rd Street, FL 7-100 New York, NY 10017',
  },
  {
    id: 'virginia',
    label: 'Virginia',
    region: 'Virginia Beach, VA',
    address: '4445 Corporation Ln Ste 264 Virginia Beach, VA 23462-3262',
  },
  {
    id: 'delaware',
    label: 'Delaware',
    region: 'Lewes, Delaware',
    address: '16192 Costal Hwy, Lewes, Delaware 19958',
  },
  {
    id: 'india',
    label: 'India (Offshore)',
    region: 'Hyderabad, Telangana',
    address:
      "1-8-382/LG/C, Queen's Plaza, Beside Rasoolpura Metro Station, Begumpet, Hyderabad Telangana 500003",
  },
] as const;

export function getGoogleMapsSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    address
  )}`;
}

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: 'https://centstone.com/privacy-policy/' },
  {
    label: 'Terms and Conditions',
    href: 'https://centstone.com/terms-and-conditions/',
  },
  { label: 'Unsubscribe', href: 'https://centstone.com/unsubscribe/' },
] as const;
