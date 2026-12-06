import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/lab.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { lab } from '@/content/lab';
import { tree } from '@/lib/source';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({
  title: 'Lab',
  description: 'The Rabbit Hole: five interactive experiments — an ASCII renderer, strange attractors, a lensing black hole, an inference-cost model and a computational geometry playground. Each says exactly how faithful it is.',
  path: '/lab',
});

const toneLabel = { exact: 'exact maths', approx: 'approximation', illustrative: 'illustrative' } as const;

export default function LabIndex() {
  return (
    <div className="lab">
      <header className="phead wrap">
        <div className="phead__meta mono">
          <span>
            <b>Lab</b> / The Rabbit Hole
          </span>
          <span>{lab.length} experiments · depth 0{lab.length}</span>
        </div>
        <div className="lab-head">
          <h1 className="display phead__title">
            The Rabbit
            <br />
            Hole<span className="accent">.</span>
          </h1>
          <div className="lab-head__aside">
            <p className="lede phead__lede">
              Things I build when a question won’t leave me alone. Every experiment runs live in your browser, explains the maths it actually uses, and says plainly how faithful it is.
            </p>
            <ul className="lab-legend mono" aria-label="Fidelity labels">
              <li>
                <i className="fid fid--exact" aria-hidden="true" /> exact — the real algorithm
              </li>
              <li>
                <i className="fid fid--approx" aria-hidden="true" /> approximation — simplified on purpose
              </li>
              <li>
                <i className="fid fid--illustrative" aria-hidden="true" /> illustrative — invented numbers
              </li>
            </ul>
          </div>
        </div>
        <div className="lab-peek" aria-hidden="true">
          <Bug pose="found" width={92} />
          <HandNote text="it goes deeper" seed={21} size={0.9} className="lab-peek__note" arrow={{ from: [60, 36], to: [92, 76], bow: 0.3, seed: 3 }} box={[132, 84]} />
        </div>
      </header>

      <ol className="hole wrap" aria-label="Experiments, by depth">
        {lab.map((x, i) => (
          <li key={x.slug} className={`hole__lvl ${i % 2 ? 'hole__lvl--r' : ''} reveal`} style={{ ['--d' as string]: i }}>
            <div className="hole__depth mono" aria-hidden="true">
              <span>−{x.depth}</span>
            </div>
            <Link href={`/lab/${x.slug}`} className="hole__card">
              <figure className="hole__fig">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.poster.src} width={x.poster.width} height={x.poster.height} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                <figcaption className="mono">
                  Fig. L{x.depth} · <span className={`fid fid--${x.fidelityTone}`} aria-hidden="true" /> {toneLabel[x.fidelityTone]}
                </figcaption>
              </figure>
              <div className="hole__text">
                <p className="mono hole__no">Depth {x.depth}</p>
                <h2 className="hole__title">{x.title}</h2>
                <p className="hole__line">{x.line}</p>
                <p className="hole__tech mono">{x.tech}</p>
                <span className="link">
                  Enter <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
            <HandNote text={x.note} seed={11 + i * 7} size={0.72} className="hole__note" strokeWidth={1.9} />
          </li>
        ))}
      </ol>

      <section className="hole-floor wrap" aria-label="End of the lab">
        <div>
          <p className="mono hole-floor__k">Depth 0{lab.length + 1}</p>
          <p className="hole-floor__t">Bottom of the hole. For now.</p>
          <p className="body">
            All of it is open source. Read the code, break it, send a better version. <a className="link link--sm ext" href={tree('lib/lab')}>lib/lab on GitHub</a>
          </p>
        </div>
        <Bug pose="asleep" width={120} className="hole-floor__bug" />
      </section>
    </div>
  );
}
