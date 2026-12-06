import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';
import '@/styles/rooms.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { getProject } from '@/content/projects';
import { loadAll } from '@/content/proof/load';
import { arena, principles } from '@/content/security';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({ title: 'Security', description: 'Authorized security work: a self-hosted attack–defense CTF arena, a Splunk triage agent, competition records awaiting official sources, and writeups.', path: '/security' });

export default function SecurityPage() {
  const bp = getProject('breachpilot')!;
  const waiting = loadAll().filter((r) => !r.publish && r.category === 'security').length;
  return (
    <>
      <header className="phead wrap sec-head">
        <div className="phead__meta mono">
          <span><b>Security</b> · ctf + writeups</span>
          <span>authorized targets only</span>
        </div>
        <h1 className="display phead__title sec-title">
          <span>Break</span> <span className="sec-title__w">things</span>
          <span className="sec-title__perm">— with permission.</span>
        </h1>
        <ul className="sec-principles mono">
          {principles.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </header>

      <section className="wrap sec-arena reveal" aria-labelledby="arena-h">
        <div className="sec-arena__copy">
          <p className="mono kicker">01 · Built for practice</p>
          <h2 className="h2" id="arena-h">{arena.name}</h2>
          <p className="sec-arena__line">{arena.line}</p>
          <p className="body">{arena.summary}</p>
          <dl className="facts sec-facts">
            {arena.facts.map(([k, v]) => (<Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>))}
          </dl>
          <a className="link" href={arena.source} rel="noopener">Source ↗</a>
        </div>
        <figure className="sec-term" aria-labelledby="term-cap">
          <div className="sec-term__bar mono"><i /><i /><i /><span>arena — round 01 · 15:00</span></div>
          <ol className="sec-term__chain">
            {arena.chain.map((c, i) => (
              <li key={c.step}>
                <span className="mono sec-term__p">{i === arena.chain.length - 1 ? '#' : '$'}</span>
                <b>{c.step}</b>
                <span>{c.detail}</span>
              </li>
            ))}
          </ol>
          <div className="sec-term__def mono">blue team: {arena.defence.join(' · ')}</div>
          <figcaption id="term-cap" className="mono cap">Puzzle chain, described from the README · no secrets shown</figcaption>
        </figure>
        <HandNote text="15 minutes. no db. pure chaos." seed={61} size={0.9} className="sec-arena__note" />
      </section>

      <section className="wrap sec-bp reveal" aria-labelledby="bp-h">
        <p className="mono kicker">02 · Defensive tooling</p>
        <div className="sec-bp__grid">
          <h2 className="h2" id="bp-h">{bp.name}</h2>
          <div>
            <p className="sec-arena__line">{bp.line}</p>
            <p className="body">{bp.summary}</p>
            <p className="mono sec-bp__honest">Rule-based scoring · no LLM call in the code · demo uses synthetic events · {bp.event}, no result stated</p>
            <div className="links">
              <Link className="link" href={`/work/${bp.slug}`}>Case study →</Link>
              <a className="link" href="https://breach-pilot.vercel.app" rel="noopener">Live demo ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap sec-split reveal" aria-label="Competitions and writeups">
        <div className="sec-box">
          <p className="mono kicker">03 · Competitions</p>
          <h2 className="h3">Results, once they have receipts.</h2>
          <p className="body">I compete with my team in authorized CTFs. {waiting > 0 ? `${waiting} security results are sitting in the vault as drafts` : 'Results will appear in the vault'} until there is an official scoreboard or certificate to link. A qualification rank is not a final rank, and a team result is not an individual one.</p>
          <Link className="link" href="/proof">The vault →</Link>
        </div>
        <div className="sec-box sec-box--empty">
          <p className="mono kicker">04 · Writeups</p>
          <h2 className="h3">Nothing published yet.</h2>
          <p className="body">Writeups go here after a competition’s rules allow sharing solutions. No live third-party targets, no unpatched details.</p>
          <div className="sec-box__bug"><Bug pose="typing" width={84} /><span className="mono">drafting…</span></div>
        </div>
      </section>
    </>
  );
}
