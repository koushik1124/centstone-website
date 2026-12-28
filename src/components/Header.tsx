'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { links } from '@/content/navigation';

function Navigation({
  pathname,
  close,
}: {
  pathname: string;
  close?: () => void;
}) {
  return (
    <nav aria-label="Main">
      {Object.entries(links).map(([label, url]) => {
        const isInternal = url.startsWith('/');
        const isCurrent =
          isInternal &&
          !url.includes('#') &&
          (pathname === url || pathname.startsWith(`${url}/`));
        const content = (
          <>
            {label}
            {label === 'Contact us' && <span aria-hidden="true">→</span>}
          </>
        );

        if (isInternal) {
          return (
            <Link
              key={label}
              href={url}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={close}
            >
              {content}
            </Link>
          );
        }

        return (
          <a key={label} href={url} onClick={close}>
            {content}
          </a>
        );
      })}
    </nav>
  );
}

export default function Header() {
  const pathname = usePathname();
  const drawer = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  function close() {
    if (drawer.current) drawer.current.open = false;
  }

  useEffect(() => {
    const desktop = matchMedia('(min-width: 70rem)');
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  return (
    <header>
      <div className="masthead">
        <Link
          href="/"
          aria-label="Centstone home"
          aria-current={pathname === '/' ? 'page' : undefined}
        >
          <Image
            src="/centstone/brand/Color-logo-no-background.svg"
            alt="Centstone"
            width={166}
            height={66}
            className="logo"
            unoptimized
            loading="eager"
          />
        </Link>
        <Navigation pathname={pathname} />
        <details
          ref={drawer}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) close();
          }}
          onKeyDown={event => {
            if (event.key === 'Escape' && drawer.current?.open) {
              close();
              trigger.current?.focus();
            }
          }}
        >
          <summary ref={trigger} aria-label="Menu">
            <span />
            <span />
            <span />
          </summary>
          <Navigation pathname={pathname} close={close} />
        </details>
      </div>
    </header>
  );
}
