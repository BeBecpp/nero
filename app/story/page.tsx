import type { Metadata } from 'next';
import Link from 'next/link';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { StoryStage, type StageChapter } from '@/components/story/StoryStage';
import { chapters } from '@/content/story';
import '@/styles/story.css';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({
  title: 'Story',
  description: 'Becoming Nero — six chapters on robotics, security, teams, research, founding ZEVQORA and building with other people. In my own words.',
  path: '/story',
});

const stageChapters: StageChapter[] = chapters.map((c) => ({ id: c.id, scene: c.scene, layout: c.layout, label: c.sceneLabel }));

/** Wrap the pull phrase where it occurs in the owner's own sentence. */
function withPull(text: string, pull?: string) {
  if (!pull) return text;
  const i = text.toLowerCase().indexOf(pull.toLowerCase());
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="story-mark">{text.slice(i, i + pull.length)}</mark>
      {text.slice(i + pull.length)}
    </>
  );
}

export default function StoryPage() {
  return (
    <article className="story">
      <header className="story-open wrap" aria-labelledby="story-title">
        <div className="phead__meta mono">
          <span>
            <b>Story</b> · Becoming Nero
          </span>
          <span>6 chapters · first person</span>
        </div>
        <div className="story-open__grid">
          <h1 className="display story-open__title" id="story-title">
            Becoming
            <br />
            <span>Nero</span>
            <span className="accent">.</span>
          </h1>
          <div className="story-open__side">
            <p className="lede story-open__lede">How curiosity turned into code, code turned into things, and things turned into teams. Told the way it happened — including the parts that failed.</p>
            <nav aria-label="Chapters" className="story-index">
              <ol>
                {chapters.map((c) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`}>
                      <span className="mono">{c.n}</span>
                      {c.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className="story-open__note" aria-hidden="true">
            <HandNote text="start here." seed={31} size={0.95} arrow={{ from: [120, 30], to: [170, 70], bow: -0.3, seed: 4 }} box={[200, 84]} />
          </div>
          <Bug pose="typing" className="story-open__bug" width={96} />
        </div>
      </header>

      <div className="story-track">
        <StoryStage chapters={stageChapters} />
        <div className="story-chapters">

        {chapters.map((c, i) => (
          <section key={c.id} id={c.id} className={`chapter-s chapter-s--${c.layout}`} data-chapter={c.id} aria-labelledby={`${c.id}-t`}>
            <div className="wrap chapter-s__wrap">
              <div className="chapter-s__col">
                <p className="chapter-s__n mono reveal" aria-hidden="true">
                  {c.n}
                </p>
                <p className="chapter-s__kicker mono reveal">
                  <b>Ch. {c.n}</b> {c.kicker}
                </p>
                <h2 className="chapter-s__title reveal" id={`${c.id}-t`}>
                  {c.title}
                </h2>
                <div className="chapter-s__body reveal">
                  {c.body.map((p, k) => (
                    <p key={k}>{withPull(p, c.pull)}</p>
                  ))}
                  {c.bridge && <p className="chapter-s__bridge">{c.bridge}</p>}
                </div>
                {c.pull && (
                  <blockquote className="chapter-s__pull reveal">
                    <p>{c.pull}</p>
                  </blockquote>
                )}
                <div className="chapter-s__foot reveal">
                  {c.proof && (
                    <ul className="chapter-s__proof" aria-label={`Evidence for ${c.title}`}>
                      {c.proof.map((p) => (
                        <li key={p.href}>
                          <Link className="link link--sm" href={p.href}>
                            {p.label} <span aria-hidden="true">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <HandNote text={c.note} seed={11 + i * 7} size={0.82} className="chapter-s__note" />
                </div>
                <figure className="chapter-s__fig">
                  {/* mobile: the stage becomes a compact inline still per chapter */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/story/${c.scene}-m.webp`} alt="" width={800} height={600} loading="lazy" decoding="async" />
                  <figcaption className="mono">{c.sceneLabel}</figcaption>
                </figure>
                {i === 1 && <Bug pose="found" className="chapter-s__bug" width={72} />}
              </div>
            </div>
          </section>
        ))}
        </div>
      </div>

      <footer className="story-close wrap" aria-labelledby="story-close-t">
        <p className="mono story-close__kicker">End of chapter 06 — not of the story</p>
        <h2 className="h2 story-close__title" id="story-close-t">
          The rest is in the work<span className="accent">.</span>
        </h2>
        <div className="story-close__cta">
          <Link className="btn" href="/work">
            See the work <span aria-hidden="true">→</span>
          </Link>
          <Link className="link" href="/contact">
            Say hi <span aria-hidden="true">→</span>
          </Link>
        </div>
      </footer>
    </article>
  );
}
