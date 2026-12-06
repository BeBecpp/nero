import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/rooms.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { Verify, VerifyKey } from '@/components/work/Verify';
import { roles } from '@/content/experience';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({ title: 'Experience', description: 'Roles, teams and organisations: founder journey, hackathon teams, research and community — each title marked with its source.', path: '/experience' });

const KIND: Record<string, string> = { founder: 'Founder', community: 'Community', event: 'Event team', team: 'Team', research: 'Research' };

export default function ExperiencePage() {
  const [lead, ...rest] = roles;
  return (
    <>
      <header className="phead wrap">
        <div className="phead__meta mono">
          <span><b>Experience</b> · roles + teams</span>
          <span>{roles.length} entries · titles sourced or marked</span>
        </div>
        <h1 className="display phead__title">
          With <span className="accent">people</span>.
        </h1>
        <p className="lede phead__lede">Most of what I’ve built, I built with others. This is who, where and in what role — and where a title is still waiting for confirmation, it says so.</p>
      </header>

      <section className="wrap xp-lead reveal" aria-labelledby="xp-lead">
        <p className="mono xp-lead__k">Now · {KIND[lead.kind]}</p>
        <h2 className="xp-lead__org" id="xp-lead">{lead.org}</h2>
        <div className="xp-lead__row">
          <p className="xp-lead__role">
            {lead.role} <Verify status={lead.roleStatus} label="title to confirm" />
          </p>
          <p className="xp-lead__sum">{lead.summary}</p>
          {lead.project && <Link className="link" href={`/work/${lead.project}`}>The build log →</Link>}
        </div>
        <HandNote text="founder journey: day one-ish" seed={51} size={0.9} className="xp-lead__note" />
      </section>

      <ol className="wrap xp" aria-label="Roles and teams">
        {rest.map((r) => (
          <li key={r.id} className={`xp__item xp__item--${r.kind} reveal`}>
            <div className="xp__when mono">
              <span>{r.when}</span>
              {r.whenStatus === 'owner' && <Verify status="owner" />}
            </div>
            <div className="xp__main">
              <p className="mono xp__kind">{KIND[r.kind]}{r.status ? ` · ${r.status}` : ''}</p>
              <h2 className="xp__org">
                {r.logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.logo.src} alt={r.logo.alt} width={r.logo.width} height={r.logo.height} className="xp__logo" loading="lazy" />
                )}
                {r.org}
              </h2>
              <p className="xp__role">
                {r.role} <Verify status={r.roleStatus} />
              </p>
            </div>
            <div className="xp__detail">
              <p>{r.summary}</p>
              {r.team && <p className="xp__team">{r.team}</p>}
              <div className="links">
                {r.project && <Link className="link" href={`/work/${r.project}`}>Project →</Link>}
                {r.source && <a className="link" href={r.source.href} rel="noopener">{r.source.label} ↗</a>}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="wrap xp-end">
        <div>
          <p className="mono">No job titles are invented here. If you worked with me and something is wrong, <Link href="/contact">tell me</Link>.</p>
          <VerifyKey />
        </div>
        <Bug pose="asleep" width={88} />
      </div>
    </>
  );
}
