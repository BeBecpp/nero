import Link from 'next/link';
import '@/styles/home.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { SignalFigure } from '@/components/gl/SignalFigure';
import { ArrowDR } from '@/components/icons';
import { getProject } from '@/content/projects';
import { published } from '@/content/proof/load';
import { evidenceLabel, typeLabel } from '@/content/proof/schema';
import { lab } from '@/content/lab';
import { chapters } from '@/content/story';
import { diagram } from '@/lib/svg';
import type { Metadata } from 'next';
import { pageMeta } from '@/lib/meta';
import { Elsewhere } from '@/components/social/Elsewhere';

export const metadata: Metadata = pageMeta({ path: '/' });


export default function Home() {
  const px = getProject('parallax-x')!;
  const proof = published().filter((r) => r.featured).slice(0, 3);
  return (
    <>
      <section className="hero" id="top" data-signal-scroll aria-labelledby="h1">
        <div className="wrap">
          <div className="hero__meta mono">
            <span>Student founder · Mongolia</span>
            <span>After hours — archive 001 / 2026</span>
          </div>
          <div className="hero__grid">
            <div className="hero__copy">
              <p className="hello mono">Hey, internet. I’m Nero.</p>
              <h1 className="h1" id="h1">
                <span>
                  <span className="ln">
                    <span className="ln__in">
                      Build<span className="dot">.</span>
                    </span>
                  </span>
                </span>
                <span className="b">
                  <span className="ln">
                    <span className="ln__in" data-text="Break.">
                      Break<span className="dot">.</span>
                    </span>
                  </span>
                  <HandNote text="(on purpose)" seed={11} size={1.15} className="note-hero" arrow={{ from: [20, 46], to: [4, 70], bow: 10, seed: 3 }} box={[160, 80]} />
                </span>
                <span className="r">
                  <span className="ln">
                    <span className="ln__in">
                      Repeat<span className="dot">.</span>
                    </span>
                  </span>
                </span>
              </h1>
              <HandNote text="(on purpose)" seed={12} size={1} className="note-hero-m" />
              <p className="intro">
                I’m <strong>Bayarbayasgalan Enkhtulga</strong>, a student technical founder and independent builder from Mongolia. I explore AI systems, defensive security, research and robotics — and the strange problems that turn curiosity into code.
              </p>
              <div className="cta">
                <Link className="btn" href="/work">
                  Explore my work <ArrowDR />
                </Link>
                <Link className="link" href="/lab">
                  Enter the lab <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
            <SignalFigure className="hero__figure" scrollRoot="[data-signal-scroll]" peek />
          </div>
          <div className="status mono">
            <p className="status__now" style={{ margin: 0 }}>
              <span className="live-dot" aria-hidden="true" />
              Currently building ZEVQORA <em>— making AI lighter.</em>
            </p>
            <span className="disc">AI / security / research / robotics / companies</span>
            <a className="status__down" href="#work">
              01 · Work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </section>

      <section className="chapter" id="work" aria-labelledby="ch1">
        <div className="wrap">
          <div className="chapter__head reveal">
            <p className="chapter__no mono" style={{ margin: 0 }}>
              <b>Ch. 01</b> Currently building
            </p>
            <p className="chapter__aside mono" style={{ margin: 0 }}>
              Status: in development
              <br />
              Role: co-founder &amp; CEO
            </p>
          </div>
          <article className="zev reveal" aria-labelledby="ch1">
            <div className="zev__copy">
              <p className="zev__name">
                ZEVQORA <small>/ LLM optimisation</small>
              </p>
              <h2 className="h2" id="ch1">
                Make AI lighter.
              </h2>
              <p className="zev__lede">
                An optimisation engineer for LLM applications. ZEVQORA finds the expensive paths in an AI product, tries deterministic or cheaper alternatives, replays representative traffic to measure the trade-offs — and leaves every change for a human to approve.
              </p>
              <ol className="steps">
                <li><span>01</span>Find the expensive execution path</li>
                <li><span>02</span>Propose a lighter candidate</li>
                <li><span>03</span>Replay it: quality, latency, cost</li>
                <li><span>04</span>A human approves — or doesn’t</li>
              </ol>
              <div className="zev__foot">
                <Link className="link" href="/work/zevqora">
                  Read the build log <span aria-hidden="true">→</span>
                </Link>
                <span className="zev__honest mono">No customers or savings claimed. Numbers arrive with the replay harness.</span>
              </div>
            </div>
            <figure className="zev__fig" style={{ margin: 0 }}>
              <figcaption className="mono">
                <span>Fig. 002 — How it should work</span>
                <span>Concept diagram · not product UI</span>
              </figcaption>
              <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: diagram('zevqora-flow') + diagram('zevqora-flow-v') }} />
            </figure>
            <HandNote text="numbers come later" seed={21} size={0.95} className="note-zev" />
          </article>
        </div>
      </section>

      <section className="chapter work" aria-labelledby="ch2">
        <div className="wrap">
          <div className="chapter__head reveal">
            <p className="chapter__no mono" style={{ margin: 0 }}>
              <b>Ch. 02</b> Selected work
            </p>
            <p className="chapter__aside mono" style={{ margin: 0 }}>
              4 of the archive · curated
            </p>
            <h2 className="h2 ch2-title" id="ch2">
              Things I built, broke, and wrote down.
            </h2>
            <p className="ch2-all">
              <Link className="link" href="/work">
                All work →
              </Link>
            </p>
          </div>

          <article className="proj proj--feature reveal" aria-labelledby="p-px">
            <Link className="proj__media" href="/work/parallax-x" aria-label="PARALLAX X case study">
              <div className="frame frame--main">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={px.hero!.src} srcSet={px.hero!.srcSet} sizes="(max-width: 900px) 100vw, 60vw" width={1440} height={900} loading="lazy" decoding="async" alt={px.hero!.alt} />
              </div>
              <div className="frame frame--phone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/projects/parallax-x-explore-mobile.webp" width={390} height={844} loading="lazy" decoding="async" alt="" />
              </div>
            </Link>
            <div className="proj__meta">
              <div className="m1">
                <p className="proj__idx mono" style={{ margin: 0 }}>
                  <b>02.1</b> 2026 · Team project · NASA Space Apps
                </p>
                <h3 className="proj__title" id="p-px">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="wordmark" src="/projects/parallax-x-wordmark.svg" alt="PARALLAX X" width={180} height={31} />
                </h3>
              </div>
              <div className="m2">
                <p className="proj__line">Find the right Earth experiment for Mars.</p>
                <p className="proj__body">An evidence-first Mars–Earth analog explorer for the wind-carved yardangs of Medusae Fossae. Its own pre-registered validation failed — and the app says so on screen instead of hiding it.</p>
              </div>
              <div className="m3">
                <dl className="facts">
                  <dt>Stack</dt>
                  <dd>Next.js · Three.js · Python DEM pipeline</dd>
                  <dt>Role</dt>
                  <dd className="todo">team member — contribution to confirm</dd>
                  <dt>Credit</dt>
                  <dd>PARALLAX X team · concept films by Khuslen</dd>
                </dl>
                <div className="links">
                  <Link className="link" href="/work/parallax-x">Case study →</Link>
                  <a className="link" href="https://parallax-x-lyart.vercel.app" rel="noopener">Live app ↗</a>
                </div>
              </div>
            </div>
          </article>

          <article className="proj proj--split reveal" aria-labelledby="p-gp">
            <Link className="proj__media" href="/work/glyphproof-mn" aria-label="GlyphProof-MN case study">
              <div className="cert" role="img" aria-label="Excerpt of a real GlyphProof-MN counterexample certificate: U+1820 versus U+1821, not equivalent in any of four contexts.">
                <div className="cert__head"><span>glyphproof-certificate-v1</span><span>gp-core-0.1</span></div>
                <div className="cert__pair">
                  <span className="mn" lang="mn-Mong">ᠠ</span><span className="cp">U+1820</span><span className="vs">vs</span>
                  <span className="mn" lang="mn-Mong">ᠡ</span><span className="cp">U+1821</span>
                </div>
                <table>
                  <tbody>
                    <tr><td>L0R0</td><td>isol ≠ isol</td><td className="neq">first divergence</td></tr>
                    <tr><td>L1R0</td><td>fin ≠ fin</td><td>differs</td></tr>
                    <tr><td>L0R1</td><td>init ≠ init</td><td>differs</td></tr>
                    <tr><td>L1R1</td><td>med ≠ med</td><td>differs</td></tr>
                  </tbody>
                </table>
                <div className="cert__foot"><span>equivalent: <b className="neq">false</b></span><span>sha256 dcde9427…9651</span></div>
              </div>
              <figure className="fig-back" style={{ margin: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/projects/glyphproof-selector-equivalence.webp" width={1188} height={684} loading="lazy" decoding="async" alt="Bar chart from the GlyphProof-MN run: base letters where a variation selector collapses to the plain base — FVS1 17, FVS2 27, FVS3 32, FVS4 0." />
              </figure>
            </Link>
            <div className="proj__meta">
              <p className="proj__idx mono" style={{ margin: 0 }}><b>02.2</b> 2026 · Research prototype</p>
              <h3 className="proj__title" id="p-gp">GlyphProof-MN</h3>
              <p className="proj__line">Can a rendering claim carry its own proof?</p>
              <p className="proj__body">A formal-methods prototype for contextual equivalence in Traditional Mongolian shaping: a finite-context symbolic model emits a certificate or a counterexample, and a real HarfBuzz renderer acts as the observational oracle.</p>
              <dl className="facts">
                <dt>Run</dt><dd>1,400 candidates × 4 boundary contexts = 5,600 shaping runs</dd>
                <dt>Scope</dt><dd>GP-Core only · not peer-reviewed · not all of UTN #57</dd>
              </dl>
              <div className="links">
                <Link className="link" href="/work/glyphproof-mn">Case study →</Link>
                <a className="link" href="/proof/glyphproof-paper/GlyphProof-MN.pdf">Paper (PDF) ↗</a>
              </div>
            </div>
          </article>

          <div className="pair">
            <article className="reveal" aria-labelledby="p-dr">
              <Link className="panel" href="/work/durem-ai" aria-label="DUREM AI case study">
                <span className="mono tag">02.3 · Local-first assistant</span>
                <div className="durem">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/projects/durem-ai-mascot.svg" alt="Дүрмээ, DUREM AI’s own mascot: a tan dog in a jacket and blue tie with an approval badge." width={240} height={240} loading="lazy" />
                  <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: diagram('durem-routing') }} />
                </div>
              </Link>
              <p className="proj__idx mono" style={{ margin: 0 }}><b id="p-dr">DUREM AI</b> 2026 · Prototype</p>
              <p className="proj__line">Knowledge with boundaries.</p>
              <p className="proj__body">General questions go to a local model; policy questions take a stricter path of rules, retrieval, access control, effective dates and source checks. Demo uses synthetic policies only.</p>
              <div className="links"><Link className="link" href="/work/durem-ai">Case study →</Link></div>
            </article>
            <article className="reveal" aria-labelledby="p-do">
              <Link className="panel" href="/work/dolly" aria-label="Dolly case study">
                <span className="mono tag">02.4 · AdventureX 2026</span>
                <span className="mono tag-r">Schematic from README</span>
                <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: diagram('dolly-gate') }} />
              </Link>
              <p className="proj__idx mono" style={{ margin: 0 }}><b id="p-do">Dolly</b> 2026 · Team build, Hangzhou</p>
              <p className="proj__line">Directing with less friction.</p>
              <p className="proj__body">A local-first production system for two cameras, a stereo mic, OBS and local transcription. Nothing is simulated: if a device or model is missing, the dependent action stays disabled.</p>
              <div className="links"><Link className="link" href="/work/dolly">Case study →</Link></div>
            </article>
          </div>
        </div>
      </section>

      <section className="chapter hproof" aria-labelledby="ch3">
        <div className="wrap">
          <div className="chapter__head reveal">
            <p className="chapter__no mono" style={{ margin: 0 }}><b>Ch. 03</b> Proof</p>
            <p className="chapter__aside mono" style={{ margin: 0 }}>Evidence first · no trophy wall</p>
          </div>
          <div className="hproof__grid">
            <div className="hproof__copy reveal">
              <h2 className="h2" id="ch3">Receipts, not adjectives.</h2>
              <p className="lede">Every claim on this site points at something you can open: a paper, a certificate, a repository file. Results without an official source stay in the drawer until they have one.</p>
              <Link className="link" href="/proof">Open the vault →</Link>
            </div>
            <ul className="hproof__wall" role="list">
              {proof.map((r, i) => {
                const m = r.media.find((x) => x.kind !== 'data');
                const thumb = m?.kind === 'pdf' ? m.thumb : m?.kind === 'image' ? m.src : undefined;
                return (
                  <li key={r.id} className={`hproof__item reveal hproof__item--${i}`}>
                    <Link href={`/proof#${r.id}`} className="hproof__paper" aria-label={`Open in the vault: ${r.title}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {thumb && <img src={thumb} alt="" loading="lazy" decoding="async" width={600} height={m?.kind === 'pdf' ? 776 : 345} />}
                    </Link>
                    <p className="mono hproof__meta">
                      <span className="hproof__dot" aria-hidden="true" />
                      {typeLabel[r.type]} · {evidenceLabel[r.evidence]}
                    </p>
                    <p className="hproof__title">{r.title}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="chapter hstory" aria-labelledby="ch4">
        <div className="wrap">
          <div className="chapter__head reveal">
            <p className="chapter__no mono" style={{ margin: 0 }}><b>Ch. 04</b> Story</p>
            <p className="chapter__aside mono" style={{ margin: 0 }}>Six chapters · first person</p>
          </div>
          <div className="hstory__grid">
            <h2 className="h2 reveal" id="ch4">
              Becoming <span className="accent">Nero</span>.
            </h2>
            <blockquote className="hstory__quote reveal">
              <p>“I got into programming because I wanted to understand how things worked. At first, a program running at all felt like a small victory.”</p>
            </blockquote>
            <ol className="hstory__list reveal">
              {chapters.map((c) => (
                <li key={c.id}>
                  <Link href={`/story#${c.id}`}>
                    <span className="mono">{c.n}</span>
                    <b>{c.title}</b>
                    <i className="mono">{c.kicker}</i>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="chapter hlab" aria-labelledby="ch5">
        <div className="wrap">
          <div className="chapter__head reveal">
            <p className="chapter__no mono" style={{ margin: 0 }}><b>Ch. 05</b> The Rabbit Hole</p>
            <p className="chapter__aside mono" style={{ margin: 0 }}>Five experiments · source included</p>
          </div>
          <div className="hlab__grid">
            <div className="hlab__copy reveal">
              <h2 className="h2" id="ch5">Things I made to understand things.</h2>
              <p className="lede">Small interactive experiments: ASCII rendering, strange attractors, bent light, inference trade-offs and computational geometry. Each one says how faithful it is.</p>
              <Link className="btn btn--ghost" href="/lab">Enter the lab <ArrowDR /></Link>
            </div>
            <ol className="hlab__list reveal">
              {lab.map(({ slug, title, line: note }, i) => (
                <li key={slug} style={{ ['--d' as string]: i }}>
                  <Link href={`/lab/${slug}`}>
                    <span className="mono hlab__depth">−{String((i + 1) * 100).padStart(3, '0')}m</span>
                    <b>{title}</b>
                    <span className="mono hlab__note">{note}</span>
                  </Link>
                </li>
              ))}
            </ol>
            <Bug pose="found" width={96} className="hlab__bug" />
          </div>
        </div>
      </section>

      <section className="chapter helse" aria-labelledby="elsewhere">
        <div className="wrap">
          <div className="chapter__head reveal">
            <p className="chapter__no mono" style={{ margin: 0 }}><b>Ch. 06</b> Elsewhere</p>
            <p className="chapter__aside mono" style={{ margin: 0 }}>One person · five platforms · one inbox</p>
          </div>
          <div className="reveal">
            <Elsewhere />
          </div>
        </div>
      </section>
    </>
  );
}
