import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/work.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { Archive } from '@/components/work/Archive';
import { ProjectMark } from '@/components/work/ProjectMark';
import { TypePlate } from '@/components/work/TypePlate';
import { Verify, VerifyKey } from '@/components/work/Verify';
import { featured, projects, type Project } from '@/content/projects';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({ title: 'Work', description: 'Featured projects and the full archive: AI systems, research, hardware prototypes and security tools — with evidence, credits and limits.', path: '/work' });

function Plate({ p, i }: { p: Project; i: number }) {
  const g = p.gallery?.[0];
  const media = p.hero ?? (g && !g.phone ? g : undefined);
  const side = i % 2 === 0 ? 'l' : 'r';
  return (
    <article className={`plate plate--${side} reveal${!media && !p.logo ? ' plate--type' : ''}`} aria-labelledby={`pl-${p.slug}`}>
      <Link href={`/work/${p.slug}`} className="plate__media" aria-label={`${p.name} case study`} style={p.accent ? ({ ['--pa' as string]: p.accent }) : undefined}>
        {media ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.src} srcSet={media.srcSet} sizes={media.srcSet ? '(max-width: 900px) 100vw, 60vw' : undefined} alt={media.alt} width={media.width} height={media.height} loading="lazy" decoding="async" className={media.phone ? 'is-phone' : media.kind === 'figure' ? 'is-figure' : ''} />
        ) : p.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.logo.src} alt={p.logo.alt} width={p.logo.width} height={p.logo.height} loading="lazy" className={`plate__logo plate__logo--${p.logo.tone ?? 'dark'}`} />
        ) : (
          <TypePlate p={p} />
        )}
        <span className="mono plate__fig">Fig. W{String(i + 1).padStart(2, '0')} · {media ? media.kind ?? 'screenshot' : p.logo ? 'original mark' : 'type plate · no visual published yet'}</span>
      </Link>
      <div className="plate__meta">
        <p className="mono plate__idx"><b>{String(i + 1).padStart(2, '0')}</b> {p.year} · {p.kind}{p.event ? ` · ${p.event}` : ''}</p>
        <h3 className="plate__title" id={`pl-${p.slug}`}><ProjectMark p={p} size="md" /></h3>
        <p className="plate__line">{p.line}</p>
        <p className="plate__body">{p.summary}</p>
        <p className="plate__role"><span className="mono">Role</span> {p.role.text} <Verify status={p.role.status} label={p.role.note} /></p>
        <Link className="link" href={`/work/${p.slug}`}>Case study →</Link>
      </div>
    </article>
  );
}

export default function WorkPage() {
  const domains = Array.from(new Set(projects.flatMap((p) => p.domains)));
  const rows = [...projects].sort((a, b) => b.updated.localeCompare(a.updated)).map((p) => ({ slug: p.slug, name: p.name, year: p.year, kind: p.kind, status: p.status, line: p.line, domains: p.domains, role: p.role.text, roleStatus: p.role.status }));
  return (
    <>
      <header className="phead wrap">
        <div className="phead__meta mono"><span><b>Work</b> · featured + archive</span><span>{projects.length} projects · sources linked</span></div>
        <h1 className="display phead__title">Work<span className="accent">.</span></h1>
        <div className="work-intro">
          <p className="lede phead__lede">Products, research and prototypes — some solo, many with a team. Each page says what was built, who built it, what the evidence is and where it stops.</p>
          <HandNote text="team work is labelled as team work" seed={31} size={0.9} className="work-intro__note" />
        </div>
      </header>
      <section className="wrap plates" aria-label="Featured projects">
        {featured.map((p, i) => <Plate key={p.slug} p={p} i={i} />)}
      </section>
      <section className="wrap archive-sec" aria-labelledby="arch-h">
        <div className="archive-sec__head">
          <h2 className="h2" id="arch-h">The archive</h2>
          <p className="mono">Newest first. A few repositories are left out on purpose until they are ready to be public portfolio pieces.</p>
          <Bug pose="typing" width={80} className="archive-sec__bug" />
        </div>
        <Archive rows={rows} domains={domains} />
        <VerifyKey className="archive-sec__key" />
      </section>
    </>
  );
}
