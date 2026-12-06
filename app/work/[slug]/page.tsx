import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';
import { notFound } from 'next/navigation';
import '@/styles/work.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { ProjectMark } from '@/components/work/ProjectMark';
import { TypePlate } from '@/components/work/TypePlate';
import { Verify, VerifyKey } from '@/components/work/Verify';
import { SHOW_REVIEW_NOTES } from '@/lib/review';
import { getProject, projects } from '@/content/projects';
import { published } from '@/content/proof/load';
import { diagramPair } from '@/lib/svg';
import { pageMeta } from '@/lib/meta';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return pageMeta({ title: p.name, description: `${p.line} ${p.summary}`.slice(0, 300), path: `/work/${p.slug}` });
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const idx = projects.indexOf(p);
  const next = projects[(idx + 1) % projects.length];
  const proof = published().filter((r) => r.projects.includes(p.slug));
  const media = [...(p.hero ? [p.hero] : []), ...(p.gallery ?? [])];
  const hero = media[0];
  const rest = media.slice(1);
  const source = p.links.find((l) => l.kind === 'source');

  return (
    <article className="cs" style={p.accent ? ({ ['--pa' as string]: p.accent }) : undefined}>
      <header className="cs__cover wrap">
        <div className="phead__meta mono">
          <span>
            <Link href="/work">Work</Link> / <b>{p.name}</b>
          </span>
          <span>
            {p.year} · {p.kind} · {p.status}
          </span>
        </div>
        <div className="cs__covergrid">
          <div className="cs__title">
            {p.logo && p.logo.kind !== 'logo' ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cs__mascot" src={p.logo.src} alt={p.logo.alt} width={p.logo.width} height={p.logo.height} />
            ) : null}
            {p.logo && p.logo.kind === 'logo' && p.logo.width / p.logo.height <= 2 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className={`cs__icon cs__icon--${p.logo.tone ?? 'dark'}`} src={p.logo.src} alt={p.logo.alt} width={p.logo.width} height={p.logo.height} />
            ) : null}
            <h1 className="cs__name">
              <ProjectMark p={p} size="lg" />
            </h1>
            <p className="cs__line">{p.line}</p>
          </div>
          <dl className="cs__facts">
            <dt>Role</dt>
            <dd>
              {p.role.text} <Verify status={p.role.status} label={p.role.note} />
            </dd>
            {p.team && (
              <>
                <dt>Team</dt>
                <dd>{p.team}</dd>
              </>
            )}
            {p.credits?.map((c) => (
              <Fragment key={c}>
                <dt>Credit</dt>
                <dd>{c}</dd>
              </Fragment>
            ))}
            {p.event && (
              <>
                <dt>Event</dt>
                <dd>{p.event}</dd>
              </>
            )}
            <dt>Stack</dt>
            <dd>{p.stack.join(' · ')}</dd>
            {p.licence && (
              <>
                <dt>Licence</dt>
                <dd>{p.licence}</dd>
              </>
            )}
            {p.commit && (
              <>
                <dt>Checked</dt>
                <dd className="mono">
                  {source ? <a href={`${source.href}/tree/${p.commit}`}>@{p.commit}</a> : `@${p.commit}`} · {p.updated}
                </dd>
              </>
            )}
          </dl>
        </div>
        {p.links.length > 0 && (
          <div className="links cs__links">
            {p.links.map((l) => (
              <a key={l.href} className="link" href={l.href} rel={l.href.startsWith('http') ? 'noopener' : undefined}>
                {l.label} {l.href.startsWith('http') || l.href.endsWith('.pdf') ? '↗' : '→'}
              </a>
            ))}
          </div>
        )}
      </header>

      {hero ? (
        <figure className={`cs__hero wrap reveal ${hero.phone ? 'cs__hero--phone' : ''} ${hero.kind === 'figure' ? 'cs__hero--figure' : ''}`}>
          <div className="frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.src} srcSet={hero.srcSet} sizes={hero.srcSet ? '(max-width: 900px) 100vw, 1300px' : undefined} alt={hero.alt} width={hero.width} height={hero.height} decoding="async" fetchPriority="high" />
          </div>
          <figcaption className="mono cap">
            <span>{hero.caption ?? 'Fig. 1'}</span>
            <span>{hero.credit ?? 'From the project repository'}</span>
          </figcaption>
        </figure>
      ) : p.diagram ? (
        <figure className="cs__hero cs__hero--diagram wrap reveal">
          <div className="cs__diagram" dangerouslySetInnerHTML={{ __html: diagramPair(p.diagram) }} />
          <figcaption className="mono cap">
            <span>Fig. 1 — schematic</span>
            <span>{p.slug === 'zevqora' ? 'Concept · not product UI' : 'Drawn from the repository docs'}</span>
          </figcaption>
        </figure>
      ) : (
        <figure className="cs__hero cs__hero--type wrap reveal">
          <div className="frame">
            <TypePlate p={p} />
          </div>
          <figcaption className="mono cap">
            <span>Fig. 1 — type plate</span>
            <span>No visual published yet · architecture from the repository</span>
          </figcaption>
        </figure>
      )}

      <div className="cs__body wrap">
        <section className="cs__sec cs__context reveal" aria-labelledby="cs-ctx">
          <h2 className="cs__h mono" id="cs-ctx">
            <b>01</b> Context
          </h2>
          <div className="cs__prose">
            <p className="cs__summary">{p.summary}</p>
            {p.problem.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <aside className="cs__margin">
            <h3 className="mono">My part</h3>
            <ul>
              {p.contribution.map((c) => (
                <li key={c.text}>
                  {c.text} <Verify status={c.status} />
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section className="cs__sec reveal" aria-labelledby="cs-arch">
          <h2 className="cs__h mono" id="cs-arch">
            <b>02</b> Architecture
          </h2>
          <ol className="flow" aria-label="Data flow, top to bottom">
            {p.architecture.map((s, i) => (
              <li key={s.label} className={s.planned ? 'is-planned' : ''}>
                <span className="mono flow__n">{String(i + 1).padStart(2, '0')}</span>
                <span className="flow__label">{s.label}</span>
                {s.detail && <span className="flow__detail">{s.detail}</span>}
                {s.planned && <span className="tag tag--pending">planned</span>}
              </li>
            ))}
          </ol>
          {p.diagram && hero && <div className="cs__diagram cs__diagram--inline" dangerouslySetInnerHTML={{ __html: diagramPair(p.diagram) }} />}
        </section>

        <section className="cs__sec reveal" aria-labelledby="cs-dec">
          <h2 className="cs__h mono" id="cs-dec">
            <b>03</b> Decisions
          </h2>
          <ol className="decisions">
            {p.decisions.map((d) => (
              <li key={d.title}>
                <h3 className="h3">{d.title}</h3>
                <p>{d.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="cs__sec reveal" aria-labelledby="cs-ev">
          <h2 className="cs__h mono" id="cs-ev">
            <b>04</b> Evidence
          </h2>
          <dl className="evidence">
            {p.evidence.map((e) => (
              <div key={e.label}>
                <dt className="mono">{e.label}</dt>
                <dd>
                  {e.value}
                  {e.source && <span className="mono evidence__src">{e.source}</span>}
                </dd>
              </div>
            ))}
          </dl>
          {rest.length > 0 && (
            <div className={`gallery gallery--${Math.min(rest.length, 3)}`}>
              {rest.map((m) => (
                <figure key={m.src} className={`gallery__item ${m.phone ? 'is-phone' : ''} ${m.kind === 'figure' ? 'is-figure' : ''}`}>
                  <div className="frame">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.src} alt={m.alt} width={m.width} height={m.height} loading="lazy" decoding="async" />
                  </div>
                  {m.caption && <figcaption className="mono cap">{m.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          {proof.length > 0 && (
            <p className="cs__proof mono">
              In the vault:{' '}
              {proof.map((r, i) => (
                <span key={r.id}>
                  {i > 0 && ' · '}
                  <Link href={`/proof#${r.id}`}>{r.title}</Link>
                </span>
              ))}
            </p>
          )}
        </section>

        <section className="cs__sec reveal" aria-labelledby="cs-lim">
          <h2 className="cs__h mono" id="cs-lim">
            <b>05</b> Limits
          </h2>
          <div className="limits paper">
            <ul>
              {p.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            {p.ai && (
              <p className="limits__ai">
                <b>AI disclosure.</b> {p.ai}
              </p>
            )}
          </div>
          <VerifyKey className="cs__vkey" />
          {SHOW_REVIEW_NOTES && p.ownerReview && p.ownerReview.length > 0 && (
            <aside className="review" aria-label="Awaiting owner review">
              <HandNote text="to confirm" seed={p.slug.length * 7} size={0.9} />
              <ul className="mono">
                {p.ownerReview.map((r) => (
                  <li key={r}>◌ {r}</li>
                ))}
              </ul>
            </aside>
          )}
        </section>
      </div>

      <nav className="cs__next wrap" aria-label="Next project">
        <Link href={`/work/${next.slug}`}>
          <span className="mono">Next</span>
          <b>{next.name}</b>
          <i>{next.line}</i>
        </Link>
        <Bug pose={idx % 2 ? 'idle' : 'typing'} width={72} className="cs__bug" />
      </nav>
    </article>
  );
}
