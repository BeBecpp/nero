'use client';

import { useEffect, useRef, useState } from 'react';
import { SocialIcon } from '@/components/social/SocialIcon';

type State = 'idle' | 'copied' | 'manual';

/**
 * The email, with a copy button. On copy BUG pops up over the panel edge holding the receipt.
 * If the Clipboard API is unavailable the address is selected so ⌘/Ctrl+C works.
 */
export function CopyEmail({ email, compact = false }: { email: string; compact?: boolean }) {
  const [state, setState] = useState<State>('idle');
  const addr = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const settle = (s: State) => {
    setState(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), s === 'copied' ? 2200 : 5000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      settle('copied');
    } catch {
      const sel = window.getSelection();
      if (addr.current && sel) {
        const range = document.createRange();
        range.selectNodeContents(addr.current);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      settle('manual');
    }
  };

  return (
    <div className={`mailcard ${compact ? 'mailcard--compact' : ''}`} data-state={state}>
      <div className="mailcard__top mono">
        <span>~/mail</span>
        <span>{state === 'copied' ? 'copied to clipboard' : state === 'manual' ? 'selected — press ⌘/Ctrl+C' : 'replies in a few days'}</span>
      </div>
      <p className="mailcard__addr">
        <span ref={addr}>{email}</span>
      </p>
      <div className="mailcard__actions">
        <button type="button" className="btn mailcard__copy" onClick={copy}>
          {state === 'copied' ? 'Copied' : 'Copy email'}
        </button>
        <a className="btn btn--ghost mailcard__write" href={`mailto:${email}`}>
          <SocialIcon icon="mail" /> Write
        </a>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'copied' ? 'Email address copied to clipboard.' : state === 'manual' ? 'Email address selected. Press Control or Command plus C to copy.' : ''}
      </span>
      <span className="mailcard__bug" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/bug-sticker-found.svg" alt="" width="78" height="78" loading="lazy" />
        <b className="mailcard__stamp mono">got it ✓</b>
      </span>
    </div>
  );
}
