'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export type ArchiveRow = { slug: string; name: string; year: number; kind: string; status: string; line: string; domains: string[]; role: string; roleStatus: string };

/** The full index. A dense, filterable table — the opposite of the featured sequence above it. */
export function Archive({ rows, domains }: { rows: ArchiveRow[]; domains: string[] }) {
  const [d, setD] = useState<string>('All');
  const list = useMemo(() => (d === 'All' ? rows : rows.filter((r) => r.domains.includes(d))), [d, rows]);
  return (
    <div className="arch">
      <div className="arch__bar">
        <div className="seg seg--wrap" role="group" aria-label="Filter by domain">
          {['All', ...domains].map((x) => (
            <button key={x} type="button" aria-pressed={d === x} onClick={() => setD(x)}>
              {x}
            </button>
          ))}
        </div>
        <p className="mono arch__count" aria-live="polite">
          {list.length} / {rows.length} projects
        </p>
      </div>
      <ol className="arch__list">
        {list.map((r, i) => (
          <li key={r.slug}>
            <Link href={`/work/${r.slug}`} className="arch__row">
              <span className="mono arch__n">{String(i + 1).padStart(2, '0')}</span>
              <span className="arch__name">{r.name}</span>
              <span className="arch__line">{r.line}</span>
              <span className="mono arch__kind">{r.kind}</span>
              <span className="mono arch__dom">{r.domains.join(' · ')}</span>
              <span className="mono arch__year">{r.year}</span>
              <span className="arch__go" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
