import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import '@/styles/lab.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { LabLoader } from '@/components/lab/LabLoader';
import { getLab, lab } from '@/content/lab';
import { pageMeta } from '@/lib/meta';

export const dynamicParams = false;

export function generateStaticParams() {
  return lab.map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const x = getLab(slug);
  if (!x) return {};
  return pageMeta({ title: `${x.title} — Lab`, description: `${x.line} ${x.fidelity}.`, path: `/lab/${x.slug}`, image: { url: x.poster.src, width: x.poster.width, height: x.poster.height, alt: x.poster.alt } });
}

const toneTag = { exact: 'tag--verified', approx: 'tag--signal', illustrative: 'tag--pending' } as const;

export default async function Experiment({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const x = getLab(slug);
  if (!x) notFound();
  const i = lab.findIndex((e) => e.slug === x.slug);
  const prev = lab[(i - 1 + lab.length) % lab.length];
  const next = lab[(i + 1) % lab.length];

  return (
    <div className="lab lab--xp">
      <header className="phead wrap xp-head">
        <div className="phead__meta mono">
          <span>
            <Link href="/lab" className="xp-crumb">
              Lab
            </Link>{' '}
            / <b>Depth {x.depth}</b>
          </span>
          <span className="xp-head__tech">{x.tech}</span>
        </div>
        <div className="xp-head__grid">
          <h1 className="display xp-title">{x.title}</h1>
          <div className="xp-head__aside">
            <p className="lede">{x.line}</p>
            <p className={`tag ${toneTag[x.fidelityTone]} xp-fid`}>{x.fidelityTone === 'exact' ? 'Exact' : x.fidelityTone === 'approx' ? 'Approximation' : 'Illustrative'}</p>
          </div>
        </div>
        {x.fidelityTone !== 'exact' && (
          <p className={`xp-warn xp-warn--${x.fidelityTone}`} role="note">
            <span className="mono">Fidelity</span> {x.fidelity}.
          </p>
        )}
      </header>

      <section className="wrap xp-wrap" aria-label={`${x.title} — live experiment`}>
        <LabLoader slug={x.slug} />
        <div className="xp-keys mono" aria-label="Keyboard">
          {x.keys.map(([k, v]) => (
            <span key={k}>
              <kbd>{k}</kbd> {v}
            </span>
          ))}
        </div>
      </section>

      <section className="wrap xp-how" aria-labelledby="how">
        <div className="xp-how__text">
          <p className="mono kicker">How it works</p>
          <h2 className="h2" id="how">
            The idea, then the maths.
          </h2>
          {x.concept.map((c, k) => (
            <p key={k} className="body">
              {c}
            </p>
          ))}
          <p className="mono xp-k">What you can change</p>
          <ul className="xp-list">
            {x.controls.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <aside className="xp-sheet paper" aria-label="Equations used">
          <p className="xp-sheet__head mono">
            <span>worksheet · {x.slug}</span>
            <span>as implemented</span>
          </p>
          <dl>
            {x.maths.map((m) => (
              <div key={m.label}>
                <dt className="mono">{m.label}</dt>
                <dd>
                  <code>{m.tex}</code>
                </dd>
              </div>
            ))}
          </dl>
          <HandNote text={x.note} seed={5 + i * 3} size={0.8} className="xp-sheet__note" strokeWidth={1.9} color="#c4371a" />
        </aside>
      </section>

      <section className="wrap xp-honest" aria-labelledby="honest">
        <div className="xp-honest__box">
          <p className="mono kicker" id="honest">
            What this is not
          </p>
          <p className="xp-honest__fid">{x.fidelity}.</p>
          <ul className="xp-list">
            {x.honesty.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </div>
        <div className="xp-refs">
          <div>
            <p className="mono xp-k">Source</p>
            <ul>
              {x.source.map((s) => (
                <li key={s.href}>
                  <a className="link link--sm ext" href={s.href} rel="noopener">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mono xp-k">Read more</p>
            <ul>
              {x.docs.map((d) => (
                <li key={d.href}>
                  {d.href.startsWith('/') ? (
                    <Link className="link link--sm" href={d.href}>
                      {d.label} <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <a className="link link--sm ext" href={d.href} rel="noopener">
                      {d.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <Bug pose="typing" width={84} className="xp-refs__bug" />
        </div>
      </section>

      <nav className="wrap xp-pn" aria-label="More experiments">
        <Link href={`/lab/${prev.slug}`} className="xp-pn__a">
          <span className="mono">← Depth {prev.depth}</span>
          <span className="xp-pn__t">{prev.title}</span>
        </Link>
        <Link href="/lab" className="xp-pn__up mono">
          All experiments
        </Link>
        <Link href={`/lab/${next.slug}`} className="xp-pn__a xp-pn__a--r">
          <span className="mono">Depth {next.depth} →</span>
          <span className="xp-pn__t">{next.title}</span>
        </Link>
      </nav>
    </div>
  );
}
