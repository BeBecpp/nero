'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUR, NeroMark } from '@/components/icons';
import { SocialIcon } from '@/components/social/SocialIcon';
import { contactNav, primaryChannels, primaryNav, secondaryNav } from '@/content/site';

const isActive = (path: string, href: string) => path === href || path.startsWith(href + '/');

export function Nav() {
  const path = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  // close the drawer on navigation
  useEffect(() => {
    if (drawer.current?.open) drawer.current.close();
  }, [path]);

  const open = () => drawer.current?.showModal();
  const close = () => drawer.current?.close();
  const cur = (href: string) => (isActive(path, href) ? 'page' : undefined);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Nero — home">
          <NeroMark />
          <b>
            nero<i>.</i>
          </b>
        </Link>
        <nav className="nav__primary" aria-label="Primary">
          <ul className="nav__links">
            {primaryNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={cur(n.href)}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="nav__contact" href={contactNav.href} aria-current={cur(contactNav.href)}>
          {contactNav.label} <ArrowUR />
        </Link>
        <button ref={opener} className="nav__menu" type="button" aria-haspopup="dialog" onClick={open}>
          <i aria-hidden="true" />
          <span>Menu</span>
        </button>
      </div>
      <dialog
        ref={drawer}
        className="drawer"
        aria-label="Site menu"
        onClose={() => opener.current?.focus()}
        onClick={(e) => {
          if (e.target === drawer.current) close();
        }}
      >
        <div className="drawer__top">
          <span className="mono">Menu</span>
          <button type="button" className="ctl drawer__close" onClick={close}>
            Close
          </button>
        </div>
        <nav aria-label="Site">
          {[...primaryNav, contactNav].map((n) => (
            <Link key={n.href} href={n.href} aria-current={cur(n.href)} onClick={close}>
              {n.label}
              <small>{n.note}</small>
            </Link>
          ))}
        </nav>
        <div className="drawer__secondary">
          {secondaryNav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={cur(n.href)} onClick={close}>
              {n.label}
            </Link>
          ))}
        </div>
        <ul className="drawer__social" aria-label="Find me on">
          {primaryChannels.map((c) => (
            <li key={c.id}>
              <a href={c.href} target="_blank" rel="me noopener noreferrer" title={c.label}>
                <SocialIcon icon={c.icon} />
                <span className="sr-only">{`${c.label} (opens in a new tab)`}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="drawer__foot">
          <span className="mono">
            psst — press <kbd>`</kbd>
            <br />
            on a keyboard
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/bug-sticker-typing.svg" alt="" width="84" height="84" />
        </div>
      </dialog>
    </header>
  );
}
