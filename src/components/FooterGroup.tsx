'use client';

import { useEffect, useState } from 'react';

export interface FooterGroupProps {
  id?: string;
  heading: string;
  className?: string;
  children: React.ReactNode;
}

export default function FooterGroup({
  id,
  heading,
  className,
  children,
}: FooterGroupProps) {
  const [isDesktop, setIsDesktop] = useState(true);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 52rem)');
    function sync() {
      const desktop = mq.matches;
      setIsDesktop(desktop);
      setOpen(desktop);
    }
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return (
    <details
      className={['footer-group', className].filter(Boolean).join(' ')}
      open={isDesktop ? true : open}
      onToggle={event => {
        if (isDesktop) {
          event.currentTarget.open = true;
          return;
        }
        setOpen(event.currentTarget.open);
      }}
    >
      <summary
        id={id}
        className="footer-group-summary"
        tabIndex={isDesktop ? -1 : undefined}
        aria-disabled={isDesktop ? true : undefined}
        onClick={event => {
          if (isDesktop) {
            event.preventDefault();
          }
        }}
      >
        <span className="footer-group-heading">{heading}</span>
        <span className="footer-group-mark" aria-hidden="true" />
      </summary>
      <div className="footer-group-content">{children}</div>
    </details>
  );
}
