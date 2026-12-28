import type { Metadata } from 'next';
import '@fontsource-variable/manrope/index.css';
import './globals.css';
import './sections.css';
import './interior.css';
import './refinement.css';
import './transitions.css';
import PageTransitions from '@/components/PageTransitions';
import { ResumeProvider } from '@/components/ResumeHandoffButton';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Centstone Services | Staffing for employers and job seekers',
  description: 'Hire talent or find jobs in healthcare, technology, engineering and more.',
  icons: { icon: '/centstone/brand/favicon.png' },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        <Header />
        <main id="main" tabIndex={-1}><ResumeProvider>{children}</ResumeProvider></main>
        <Footer />
        <PageTransitions />
      </body>
    </html>
  );
}
