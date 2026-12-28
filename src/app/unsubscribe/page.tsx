import InformationPage from '@/components/InformationPage';
import { CONTACT_INFO } from '@/content/site';

export const metadata = { title: 'Unsubscribe | Centstone Services' };

const subject = encodeURIComponent('Unsubscribe from recruitment emails');
const body = encodeURIComponent('Please remove this email address from future Centstone recruitment emails. Thank you.');

export default function Unsubscribe() {
  return (
    <InformationPage
      title="Unsubscribe"
      introduction="To stop receiving recruitment emails, send a removal request to Centstone from the address that receives the messages."
      sections={[
        {
          heading: 'Open an email draft',
          content: (
            <>
              <p>The button opens a prefilled request in your email app. If the app does not open, write to {CONTACT_INFO.email} with the subject “Unsubscribe from recruitment emails.”</p>
              <a className="button primary" href={`${CONTACT_INFO.emailHref}?subject=${subject}&body=${body}`}>
                Draft unsubscribe email
              </a>
            </>
          ),
        },
        {
          heading: 'Review and send',
          content: <p>Check the sender address and send the message from your email app. You do not need to attach a resume. Opening the draft does not send a request or automatically remove you from a mailing list.</p>,
        },
      ]}
    />
  );
}
