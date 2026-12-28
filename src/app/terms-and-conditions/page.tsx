import Link from 'next/link';
import InformationPage from '@/components/InformationPage';
import { CONTACT_INFO } from '@/content/site';

export const metadata = { title: 'Terms and Conditions | Centstone Services' };

export default function TermsAndConditions() {
  return (
    <InformationPage
      title="Terms and Conditions"
      introduction="These terms outline the permitted use of this website demonstration, its features and available services."
      note="These demonstration terms have not been formally approved by Centstone."
      sections={[
        {
          heading: 'Exploring staffing services',
          content: <p>Use the service descriptions and hiring model selector to compare options. An inquiry starts a conversation. It does not set rates, reserve staff or create a staffing agreement.</p>,
        },
        {
          heading: 'Job listings and resumes',
          content: <p>The <Link href="/careers">Careers</Link> page shows selected opportunities. Openings and requirements can change. Confirm availability with a recruiter before making plans. Sharing a resume expresses interest and does not complete a formal application or guarantee an interview.</p>,
        },
        {
          heading: 'Responsible use',
          content: <p>Only share material you have permission to provide. Use sample details and a sample resume when testing the forms. Do not upload harmful files, send unsolicited bulk messages or interfere with other visitors’ access.</p>,
        },
        {
          heading: 'Content and third-party services',
          content: <p>Ask the relevant rights holder before reusing photographs, logos or other materials. External services such as Google Maps have their own terms.</p>,
        },
        {
          heading: 'Privacy and questions',
          content: <p>Read the <Link href="/privacy-policy">Privacy Policy</Link> to learn how the forms handle information. For questions about staffing services or these terms, email <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a>.</p>,
        },
      ]}
    />
  );
}
