import Link from 'next/link';
import Image from 'next/image';
import { links } from '@/content/navigation';
import {
  CONTACT_INFO,
  INDUSTRY_LINKS,
  LEGAL_LINKS,
  OFFICE_LOCATIONS,
  SERVICE_LINKS,
} from '@/content/site';
import FooterGroup from '@/components/FooterGroup';

export default function Footer() {
  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="frame footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Link
              href="/"
              className="footer-logo-plate"
              aria-label="Centstone home"
            >
              <Image
                src="/centstone/brand/Color-logo-no-background.svg"
                alt="Centstone"
                width={166}
                height={66}
                className="footer-logo"
                unoptimized
              />
            </Link>
            <p className="footer-tagline">
              Staffing for healthcare, technology, engineering and more.
            </p>
            <div className="footer-direct-contact">
              <a href={CONTACT_INFO.emailHref}>{CONTACT_INFO.email}</a>
              <a href={CONTACT_INFO.phoneHref}>{CONTACT_INFO.phone}</a>
            </div>
          </div>

          <div className="footer-nav-grid">
            <FooterGroup heading="Company" className="footer-col">
              <ul>
                <li>
                  <Link href={links.Employers}>Employers</Link>
                </li>
                <li>
                  <Link href={links['Job Seekers']}>Job Seekers</Link>
                </li>
                <li>
                  <Link href={links.Careers}>Careers</Link>
                </li>
                <li>
                  <Link href={links['Contact us']}>Contact us</Link>
                </li>
                <li>
                  <Link href="/employers#inquiry">Share hiring needs</Link>
                </li>
              </ul>
            </FooterGroup>

            <FooterGroup heading="Services" className="footer-col">
              <ul>
                {SERVICE_LINKS.map(({ label, href }) => (
                  <li key={label}>
                    {href.startsWith('/') ? (
                      <Link href={href}>{label}</Link>
                    ) : (
                      <a href={href}>{label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </FooterGroup>

            <FooterGroup
              heading="Industries"
              className="footer-col footer-col-industries"
            >
              <ul className="footer-industries-list">
                <li>
                  <Link href="/industries">Industries overview</Link>
                </li>
                {INDUSTRY_LINKS.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </FooterGroup>
          </div>
        </div>

        <FooterGroup
          id="footer-offices-title"
          heading="Office locations"
          className="footer-offices"
        >
          <ul className="office-grid">
            {OFFICE_LOCATIONS.map(({ label, address }) => (
              <li key={label}>
                <strong>{label}</strong>
                <span>{address}</span>
              </li>
            ))}
          </ul>
        </FooterGroup>

        <div className="footer-bottom">
          <ul className="footer-legal" aria-label="Legal and preferences">
            {LEGAL_LINKS.map(({ label, href }) => (
              <li key={label}>
                <a href={href}>
                  {label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (external page on centstone.com)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="footer-copyright">
            &copy; 2026 Centstone. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
