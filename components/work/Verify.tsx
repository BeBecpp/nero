import { type Verify as V } from '@/content/projects';

/**
 * Evidence status, said quietly.
 *   verified — nothing: the linked source is the evidence
 *   owner    — a small ring mark, explained once per page by <VerifyKey />
 *   confirm  — plain words ("to confirm"), never styled as a credential
 */
export function Verify({ status, label }: { status: V; label?: string }) {
  if (status === 'verified') return null;
  if (status === 'owner')
    return (
      <sup className="vmark" title="Reported by me or my team; not yet backed by a public source">
        <span aria-hidden="true">°</span>
        <span className="sr-only">(owner-reported)</span>
      </sup>
    );
  return <span className="tbc">{label ?? 'to confirm'}</span>;
}

/** One line per page that explains the marks. */
export function VerifyKey({ className = '' }: { className?: string }) {
  return (
    <p className={`vkey mono ${className}`}>
      <span aria-hidden="true" className="vkey__m">°</span> reported by me or my team, not yet backed by a public source. Anything marked <span className="tbc">to confirm</span> is not stated as fact.
    </p>
  );
}
