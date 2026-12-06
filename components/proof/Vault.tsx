'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ProofRecord } from '@/content/proof/schema';

type Labels = { type: Record<string, string>; category: Record<string, string>; evidence: Record<string, string> };
type Filter = { type: string; category: string; evidence: string };
const ALL = 'all';

function fmtDate(d: string) {
  const [y, m, day] = d.split('-');
  if (!m) return y;
  const mon = new Date(Number(y), Number(m) - 1, 1).toLocaleString('en', { month: 'short' });
  return day ? `${Number(day)} ${mon} ${y}` : `${mon} ${y}`;
}

function thumbOf(r: ProofRecord) {
  for (const m of r.media) {
    if (m.kind === 'pdf' && m.thumb) return { src: m.thumb, w: m.thumbWidth ?? 600, h: m.thumbHeight ?? 776 };
    if (m.kind === 'image') return { src: m.src, w: m.width, h: m.height };
  }
  return null;
}

function DataPreview({ src }: { src: string }) {
  const [text, setText] = useState<string>('Loading…');
  useEffect(() => {
    let ok = true;
    fetch(src)
      .then((r) => r.text())
      .then((t) => ok && setText(JSON.stringify(JSON.parse(t), null, 2)))
      .catch(() => ok && setText('Could not load the file. Use the link below.'));
    return () => {
      ok = false;
    };
  }, [src]);
  return (
    <pre className="viewer__data" tabIndex={0} aria-label="File contents">
      {text}
    </pre>
  );
}

export function Vault({ records, labels, pending, projectNames }: { records: ProofRecord[]; labels: Labels; pending: number; projectNames: Record<string, string> }) {
  const [f, setF] = useState<Filter>({ type: ALL, category: ALL, evidence: ALL });
  const [open, setOpen] = useState<number | null>(null);
  const [mediaIdx, setMediaIdx] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const list = useMemo(
    () => records.filter((r) => (f.type === ALL || r.type === f.type) && (f.category === ALL || r.category === f.category) && (f.evidence === ALL || r.evidence === f.evidence)),
    [records, f],
  );
  const years = useMemo(() => {
    const m = new Map<string, ProofRecord[]>();
    for (const r of list) {
      const y = r.date.slice(0, 4);
      m.set(y, [...(m.get(y) ?? []), r]);
    }
    return [...m.entries()];
  }, [list]);

  const used = (k: keyof Filter) => Array.from(new Set(records.map((r) => r[k] as string)));
  const filtered = f.type !== ALL || f.category !== ALL || f.evidence !== ALL;

  const show = useCallback(
    (i: number, from?: HTMLElement | null) => {
      if (from) opener.current = from;
      setOpen(i);
      setMediaIdx(0);
      const d = dlg.current;
      if (d && !d.open) d.showModal();
      history.replaceState(null, '', `#${list[i].id}`);
    },
    [list],
  );
  const close = useCallback(() => {
    dlg.current?.close();
  }, []);

  // deep link: /proof#id (on load and when the hash changes, e.g. from the home page or the terminal)
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id || dlg.current?.open) return;
      const i = list.findIndex((r) => r.id === id);
      if (i >= 0) show(i, document.getElementById(`v-${id}`));
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onClose = () => {
      setOpen(null);
      history.replaceState(null, '', location.pathname);
      opener.current?.focus();
    };
    d.addEventListener('close', onClose);
    return () => d.removeEventListener('close', onClose);
  }, []);

  const step = (dir: number) => {
    if (open === null || list.length < 2) return;
    show((open + dir + list.length) % list.length);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'PRE') return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };

  const r = open !== null ? list[open] : null;
  const viewable = r ? r.media : [];
  const m = viewable[mediaIdx];

  let n = 0;
  return (
    <div className="vault">
      <div className="vault__filters" role="group" aria-label="Filter the vault">
        {(['type', 'category', 'evidence'] as const).map((k) => (
          <label key={k} className="vault__select">
            <span className="mono">{k}</span>
            <select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
              <option value={ALL}>All</option>
              {used(k).map((v) => (
                <option key={v} value={v}>
                  {labels[k][v] ?? v}
                </option>
              ))}
            </select>
          </label>
        ))}
        {filtered && (
          <button type="button" className="ctl" onClick={() => setF({ type: ALL, category: ALL, evidence: ALL })}>
            Clear filters
          </button>
        )}
        <p className="mono vault__count" aria-live="polite">
          {list.length} of {records.length} shown
        </p>
      </div>

      {list.length === 0 ? (
        <div className="vault__empty">
          <p className="h3">Nothing here with those filters.</p>
          <p className="mono">BUG checked twice. Try clearing them.</p>
          <button type="button" className="btn btn--ghost" onClick={() => setF({ type: ALL, category: ALL, evidence: ALL })}>
            Clear filters
          </button>
        </div>
      ) : (
        years.map(([y, rs]) => (
          <section key={y} className="vault__year" aria-labelledby={`y-${y}`}>
            <h2 className="vault__ylabel" id={`y-${y}`}>
              {y}
            </h2>
            <ul className="vault__wall" role="list">
              {rs.map((rec) => {
                const i = n++;
                const t = thumbOf(rec);
                return (
                  <li key={rec.id} className={`vrec ${t ? 'vrec--paper' : 'vrec--plain'}`}>
                    <button type="button" id={`v-${rec.id}`} className="vrec__btn" onClick={(e) => show(i, e.currentTarget)} aria-haspopup="dialog">
                      <span className="vrec__sheet" aria-hidden={!t}>
                        {t ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={t.src} alt="" width={t.w} height={t.h} loading="lazy" decoding="async" />
                        ) : (
                          <span className="vstub">
                            <span className="vstub__top mono">
                              <span>Logbook</span>
                              <span>{fmtDate(rec.date)}</span>
                            </span>
                            <span className="vstub__event">{rec.title.split(' — ')[0]}</span>
                            <span className="vstub__rows mono">
                              <span>{rec.title.includes(' — ') ? rec.title.split(' — ').slice(1).join(' — ') : labels.category[rec.category]}</span>
                              <span>{rec.scope === 'team' ? `Team${rec.team ? ` · ${rec.team}` : ''}` : 'Solo'}</span>
                            </span>
                            <span className="vstub__foot mono">No certificate on file</span>
                          </span>
                        )}
                      </span>
                      <span className="vrec__meta mono">
                        {rec.featured && rec.evidence === 'source-verified' && <i className="vrec__dot" aria-label="Featured, source-verified" />}
                        {labels.type[rec.type]} · {fmtDate(rec.date)}
                      </span>
                      <span className="vrec__title">{rec.title}</span>
                      <span className="vrec__issuer">{rec.issuer}</span>
                      <span className={`tag ${rec.evidence === 'source-verified' ? 'tag--verified' : 'tag--owner'}`}>{labels.evidence[rec.evidence]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      {pending > 0 && (
        <p className="vault__pending mono">
          <span aria-hidden="true">◌</span> {pending} more {pending === 1 ? 'record is' : 'records are'} waiting for official evidence and {pending === 1 ? 'is' : 'are'} not shown. Nothing goes on this wall without a source.
        </p>
      )}

      <dialog ref={dlg} className="viewer" aria-labelledby="viewer-title" onKeyDown={onKey} onClick={(e) => e.target === dlg.current && close()}>
        {r && (
          <div className="viewer__inner">
            <header className="viewer__top">
              <p className="mono">
                {open! + 1} / {list.length} · {labels.type[r.type]} · {labels.category[r.category]}
              </p>
              <div className="viewer__nav">
                <button type="button" className="ctl" onClick={() => step(-1)} disabled={list.length < 2} aria-label="Previous record">
                  ←
                </button>
                <button type="button" className="ctl" onClick={() => step(1)} disabled={list.length < 2} aria-label="Next record">
                  →
                </button>
                <button type="button" className="ctl" onClick={close} autoFocus>
                  Close <span className="mono">esc</span>
                </button>
              </div>
            </header>
            <div className="viewer__body">
              <div className="viewer__stage">
                {!m && (
                  <div className="viewer__none">
                    <p className="h3">No document attached.</p>
                    <p className="mono">{r.note ?? 'The owner has not supplied a certificate or file for this record yet.'}</p>
                  </div>
                )}
                {m?.kind === 'image' && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.src} alt={m.alt} width={m.width} height={m.height} className="viewer__img" />
                )}
                {m?.kind === 'pdf' && (
                  <object data={`${m.src}#view=FitH`} type="application/pdf" className="viewer__pdf" aria-label={m.alt}>
                    {m.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.thumb} alt={m.alt} className="viewer__img" />
                    )}
                    <p className="mono">This browser can’t show PDFs inline. <a href={m.src}>Open the PDF</a>.</p>
                  </object>
                )}
                {m?.kind === 'data' && <DataPreview src={m.src} />}
                {viewable.length > 1 && (
                  <div className="seg viewer__media" role="group" aria-label="Attached files">
                    {viewable.map((x, i) => (
                      <button key={x.src} type="button" aria-pressed={i === mediaIdx} onClick={() => setMediaIdx(i)}>
                        {x.kind === 'data' ? x.label : x.kind === 'pdf' ? 'PDF' : 'Image'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <aside className="viewer__info">
                <h2 className="h3" id="viewer-title">
                  {r.title}
                </h2>
                <dl>
                  <dt>Issuer</dt>
                  <dd>{r.issuer}</dd>
                  <dt>Date</dt>
                  <dd>{fmtDate(r.date)}</dd>
                  <dt>Scope</dt>
                  <dd>
                    {r.scope === 'team' ? `Team${r.team ? ` — ${r.team}` : ''}` : 'Individual'}
                  </dd>
                  {r.outcome && (
                    <>
                      <dt>Outcome</dt>
                      <dd>{r.outcome}</dd>
                    </>
                  )}
                  <dt>Evidence</dt>
                  <dd>
                    <span className={`tag ${r.evidence === 'source-verified' ? 'tag--verified' : 'tag--owner'}`}>{labels.evidence[r.evidence]}</span>
                  </dd>
                </dl>
                <p className="viewer__desc">{r.description}</p>
                {r.note && m && <p className="mono viewer__note">{r.note}</p>}
                <div className="viewer__links">
                  {m && m.kind !== 'data' && (
                    <a className="link" href={m.src} target="_blank" rel="noopener">
                      Open file ↗
                    </a>
                  )}
                  {m?.kind === 'data' && (
                    <a className="link" href={m.src} download>
                      Download {m.label}
                    </a>
                  )}
                  {r.source && (
                    <a className="link" href={r.source.url} rel="noopener">
                      Source: {r.source.label} ↗
                    </a>
                  )}
                  {r.verifyUrl && (
                    <a className="link" href={r.verifyUrl} rel="noopener">
                      How to verify ↗
                    </a>
                  )}
                  {r.projects.map((p) => (
                    <a key={p} className="link" href={`/work/${p}`}>
                      Project: {projectNames[p] ?? p} →
                    </a>
                  ))}
                </div>
                <p className="mono viewer__keys">← → next record · esc close</p>
              </aside>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
