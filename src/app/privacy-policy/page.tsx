import Link from 'next/link';
import InformationPage from '@/components/InformationPage';
import { CONTACT_INFO } from '@/content/site';

export const metadata = { title: 'Privacy Policy | Centstone Services' };

export default function PrivacyPolicy() {
  return (
    <InformationPage
      title="Privacy Policy"
      introduction="This privacy notice explains how information is collected, used and handled within this website demonstration."
      note="Prepared for demonstration purposes. This notice has not been formally approved by Centstone."
      sections={[
        {
          heading: 'Employer inquiries',
          content: <p>When you ask about hiring, the form collects your work email, the role you want to fill and a description of your needs. These details help the recipient understand the position and respond. Leave out confidential records and personal details about other people.</p>,
        },
        {
          heading: 'Resumes and contact details',
          content: <p>The resume form asks for your name, email, industry, preferred role, a PDF or DOCX resume and permission to contact you. Your phone number is optional. Use sample information for this demonstration and keep sensitive details such as identification numbers out of the file.</p>,
        },
        {
          heading: 'Where submissions go',
          content: <p>When delivery is configured, the server checks your submission and uses Resend to email it to the designated inbox. Your resume travels with the email as an attachment. The site has no applicant database. Email copies may remain with the provider or in the receiving mailbox.</p>,
        },
        {
          heading: 'Request checks and external services',
          content: <p>To limit repeated submissions, the server uses the IP address available with a request to count attempts in memory. If you open an office map, you leave this site and Google Maps handles your visit under its own privacy terms.</p>,
        },
        {
          heading: 'Questions and contact preferences',
          content: <p>For questions about access, retention or removal of your information, email <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a>. To stop recruitment emails, see <Link href="/unsubscribe">Unsubscribe</Link>.</p>,
        },
      ]}
    />
  );
}
