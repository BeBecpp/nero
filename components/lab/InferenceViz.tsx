'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { FIG, ROUTE_LABEL, evaluate, type InferenceParams, type RouteId } from '@/lib/lab/inference-model';
import { rng, useLabEnv } from '@/lib/lab/env';
import { Btn, Panel, Row, Slider, Toggle } from './controls';

type Pt = [number, number];
type Layout = {
  w: number;
  h: number;
  nodes: Record<string, { at: Pt; label: string }>;
  trunk: Pt[];
  paths: Record<RouteId, Pt[]>;
  escalate: Pt[];
  resp: Pt;
};

const WIDE: Layout = (() => {
  const route: Pt = [300, 215];
  const resp: Pt = [905, 215];
  const ys: Record<RouteId, number> = { cache: 62, rule: 150, small: 272, large: 372 };
  const p = (id: RouteId, mids: number[]): Pt[] => [route, [390, ys[id]], ...mids.map((x) => [x, ys[id]] as Pt), [800, ys[id]], resp];
  return {
    w: 960,
    h: 430,
    nodes: {
      req: { at: [52, 215], label: 'request' },
      tok: { at: [176, 215], label: 'tokenise' },
      route: { at: route, label: 'router' },
      cache: { at: [500, ys.cache], label: 'cache' },
      rule: { at: [500, ys.rule], label: 'rule' },
      small: { at: [500, ys.small], label: 'small' },
      verify: { at: [660, ys.small], label: 'verify' },
      large: { at: [600, ys.large], label: 'large' },
      resp: { at: resp, label: 'response' },
    },
    trunk: [[52, 215], [176, 215], route],
    paths: { cache: p('cache', [500]), rule: p('rule', [500]), small: p('small', [500, 660]), large: p('large', [600]) },
    escalate: [[660, ys.small], [660, ys.large - 2], [600, ys.large]],
    resp,
  };
})();

const TALL: Layout = (() => {
  const route: Pt = [200, 168];
  const resp: Pt = [200, 700];
  const xs: Record<RouteId, number> = { cache: 48, rule: 148, small: 252, large: 352 };
  const p = (id: RouteId, mids: number[]): Pt[] => [route, [xs[id], 236], ...mids.map((y) => [xs[id], y] as Pt), [xs[id], 600], resp];
  return {
    w: 400,
    h: 740,
    nodes: {
      req: { at: [200, 34], label: 'request' },
      tok: { at: [200, 100], label: 'tokenise' },
      route: { at: route, label: 'router' },
      cache: { at: [xs.cache, 320], label: 'cache' },
      rule: { at: [xs.rule, 320], label: 'rule' },
      small: { at: [xs.small, 320], label: 'small' },
      verify: { at: [xs.small, 440], label: 'verify' },
      large: { at: [xs.large, 380], label: 'large' },
      resp: { at: resp, label: 'response' },
    },
    trunk: [[200, 34], [200, 100], route],
    paths: { cache: p('cache', [320]), rule: p('rule', [320]), small: p('small', [320, 440]), large: p('large', [380]) },
    escalate: [[xs.small, 440], [xs.large - 2, 440], [xs.large, 380]],
    resp,
  };
})();

const ROUTES: RouteId[] = ['cache', 'rule', 'small', 'large'];
const toD = (pts: Pt[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');

function polyAt(pts: Pt[], t: number): Pt {
  const seg: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(l);
    total += l;
  }
  let d = t * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= seg[i];
  }
  return pts[pts.length - 1];
}

const ms = (v: number) => `${Math.round(v).toLocaleString('en')} ms`;
const units = (v: number) => (v < 0.01 ? v.toFixed(4) : v.toFixed(3));
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const delta = (now: number, base: number) => {
  const d = (now - base) / base;
  if (Math.abs(d) < 0.0005) return '±0%';
  return `${d > 0 ? '+' : '−'}${Math.abs(d * 100).toFixed(d > -0.1 && d < 0.1 ? 1 : 0)}%`;
};

export default function InferenceViz() {
  const env = useLabEnv(false);
  const [x, setX] = useState<InferenceParams>({ cache: true, cacheHit: 0.3, rule: true, known: 0.2, small: true, smallShare: 0.6, batching: false });
  const [playing, setPlaying] = useState(true);
  const [narrow, setNarrow] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const dotsG = useRef<SVGGElement>(null);
  const r = useMemo(() => evaluate(x), [x]);
  const L = narrow ? TALL : WIDE;
  const set = <K extends keyof InferenceParams>(k: K, v: InferenceParams[K]) => setX((prev) => ({ ...prev, [k]: v }));

  useEffect(() => {
    if (env.ready && env.reduced) setPlaying(false);
  }, [env.ready, env.reduced]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 620));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // request dots: route chosen by the model's probabilities; travel time grows with latency
  const model = useRef(r);
  model.current = r;
  useEffect(() => {
    const g = dotsG.current;
    const el = wrap.current;
    if (!g || !el || !playing) {
      if (g) g.replaceChildren();
      return;
    }
    const rand = rng(42);
    const NS = 'http://www.w3.org/2000/svg';
    type Dot = { el: SVGCircleElement; pts: Pt[]; t: number; dur: number };
    const dots: Dot[] = [];
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    const spawn = () => {
      const m = model.current;
      let u = rand();
      let id: RouteId = 'large';
      for (const q of m.paths) {
        if (u < q.p) {
          id = q.id;
          break;
        }
        u -= q.p;
      }
      const path = m.paths.find((q) => q.id === id)!;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('r', '4.5');
      c.setAttribute('class', `inf-dot inf-dot--${id}`);
      g.appendChild(c);
      const dur = 0.9 + 2.6 * (Math.log10(Math.max(10, path.latency)) - 1) / 2.3;
      dots.push({ el: c, pts: [...L.trunk.slice(0, -1), ...L.paths[id]], t: 0, dur });
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      while (acc > 0.14) {
        acc -= 0.14;
        if (dots.length < 48) spawn();
      }
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.t += dt / d.dur;
        if (d.t >= 1) {
          d.el.remove();
          dots.splice(i, 1);
          continue;
        }
        const [px, py] = polyAt(d.pts, d.t);
        d.el.setAttribute('cx', px.toFixed(1));
        d.el.setAttribute('cy', py.toFixed(1));
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      if (!document.hidden && visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      g.replaceChildren();
    };
  }, [playing, L]);

  const bars = [
    { k: 'latency' as const, label: 'Mean latency', now: r.latency, base: r.baseline.latency, fmt: ms, better: 'lower' },
    { k: 'cost' as const, label: 'Cost / request', now: r.cost, base: r.baseline.cost, fmt: (v: number) => `${units(v)} u`, better: 'lower' },
    { k: 'quality' as const, label: 'Quality', now: r.quality, base: r.baseline.quality, fmt: pct, better: 'higher' },
  ];
  const summary = `Mean latency ${ms(r.latency)} (${delta(r.latency, r.baseline.latency)} vs. all-large baseline), cost ${units(r.cost)} units (${delta(r.cost, r.baseline.cost)}), quality ${pct(r.quality)} (${delta(r.quality, r.baseline.quality)}).`;

  return (
    <div className="xp xp--inference">
      <div className="xp-stage xp-stage--svg" data-state="live" ref={wrap}>
        <p className="inf-banner mono" role="note">
          Illustrative model with made-up numbers — not ZEVQORA measurements.
        </p>
        <svg className="inf-svg" viewBox={`0 0 ${L.w} ${L.h}`} role="img" aria-labelledby="inf-t inf-d">
          <title id="inf-t">Request pipeline</title>
          <desc id="inf-d">
            Requests are tokenised and routed to one of four paths. Current split: {r.paths.map((q) => `${ROUTE_LABEL[q.id]} ${pct(q.p)}`).join(', ')}.
          </desc>
          <path d={toD(L.trunk)} className="inf-trunk" />
          {ROUTES.map((id) => {
            const q = r.paths.find((z) => z.id === id)!;
            return <path key={id} d={toD(L.paths[id])} className={`inf-path inf-path--${id} ${q.enabled && q.p > 0.001 ? '' : 'is-off'}`} style={{ strokeWidth: 1.5 + q.p * 16 }} />;
          })}
          <path d={toD(L.escalate)} className={`inf-esc ${x.small ? '' : 'is-off'}`} />
          {x.small && (
            <text className="inf-esc-label" x={(L.escalate[0][0] + L.escalate[1][0]) / 2 + (narrow ? 0 : 8)} y={(L.escalate[0][1] + L.escalate[1][1]) / 2 + (narrow ? 22 : 0)} textAnchor={narrow ? 'middle' : 'start'}>
              {Math.round(FIG.escalate * 100)}% escalate
            </text>
          )}
          <g ref={dotsG} />
          {Object.entries(L.nodes).map(([k, n]) => {
            const route = (ROUTES as string[]).includes(k) ? r.paths.find((q) => q.id === k) : undefined;
            const off = (route && !route.enabled) || (k === 'verify' && !x.small);
            return (
              <g key={k} className={`inf-node ${off ? 'is-off' : ''} ${k === 'large' ? 'inf-node--large' : ''}`} transform={`translate(${n.at[0]} ${n.at[1]})`}>
                <rect x={-36} y={-15} width={72} height={30} rx={15} />
                <text y={4} textAnchor="middle">
                  {n.label}
                </text>
                {route && narrow && <rect className="inf-share-plate" x={-25} y={20} width={50} height={17} rx={4} />}
                {route && (
                  <text className="inf-share" y={narrow ? 32 : -24} textAnchor="middle">
                    {pct(route.p)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="inf-bars" aria-hidden="true">
          {bars.map((b) => {
            const max = Math.max(b.now, b.base) * 1.05;
            const good = b.better === 'lower' ? b.now < b.base : b.now > b.base;
            return (
              <div className="inf-bar" key={b.k}>
                <div className="inf-bar__head mono">
                  <span>{b.label}</span>
                  <span>
                    {b.fmt(b.now)} <b className={good ? 'is-good' : 'is-bad'}>{delta(b.now, b.base)}</b>
                  </span>
                </div>
                <div className="inf-bar__track">
                  <span className="inf-bar__base" style={{ width: `${(b.base / max) * 100}%` }} />
                  <span className="inf-bar__now" style={{ width: `${(b.now / max) * 100}%` }} />
                </div>
              </div>
            );
          })}
          <p className="inf-bars__legend mono">outline = baseline: every request to the large model</p>
        </div>
        <p className="sr-only" aria-live="polite">
          {summary}
        </p>
      </div>

      <Panel
        title="Optimisations"
        foot={
          <Row>
            <Btn onClick={() => setPlaying((v) => !v)} pressed={playing}>
              {playing ? 'Pause flow' : 'Play flow'}
            </Btn>
            <Btn onClick={() => setX({ cache: false, cacheHit: 0.3, rule: false, known: 0.2, small: false, smallShare: 0.6, batching: false })}>Baseline</Btn>
          </Row>
        }
      >
        <Toggle label="Prompt cache" hint="answer repeats from cache" checked={x.cache} onChange={(v) => set('cache', v)} />
        <Slider label="Cache hit rate" value={x.cacheHit} min={0} max={0.8} step={0.01} onChange={(v) => set('cacheHit', v)} format={pct} disabled={!x.cache} />
        <Toggle label="Deterministic rule" hint="a known intent never reaches a model" checked={x.rule} onChange={(v) => set('rule', v)} />
        <Slider label="Known-intent share" value={x.known} min={0} max={0.5} step={0.01} onChange={(v) => set('known', v)} format={pct} disabled={!x.rule} />
        <Toggle label="Small-model routing" hint={`verifier escalates ${Math.round(FIG.escalate * 100)}% to large`} checked={x.small} onChange={(v) => set('small', v)} />
        <Slider label="Routed to small" value={x.smallShare} min={0} max={1} step={0.01} onChange={(v) => set('smallShare', v)} format={pct} disabled={!x.small} />
        <Toggle label="Batching" hint={`−${Math.round((1 - FIG.batch.costFactor) * 100)}% model cost, +${FIG.batch.queue} ms queue`} checked={x.batching} onChange={(v) => set('batching', v)} />
      </Panel>

      <div className="inf-detail">
        <div className="inf-formula">
          <p className="mono xp-k">The formula, with your numbers</p>
          <p className="inf-eq">
            <span className="inf-eq__lhs">E[L] = Σ pᵢ·Lᵢ =</span>{' '}
            {r.paths
              .filter((q) => q.p > 0.0005)
              .map((q, i) => (
                <span key={q.id}>
                  {i > 0 && ' + '}
                  <span className={`inf-term inf-term--${q.id}`}>
                    {q.p.toFixed(2)}·{Math.round(q.latency)}
                  </span>
                </span>
              ))}{' '}
            = <b>{ms(r.latency)}</b>
          </p>
          <p className="inf-eq">
            <span className="inf-eq__lhs">E[C] = Σ pᵢ·Cᵢ =</span>{' '}
            {r.paths
              .filter((q) => q.p > 0.0005)
              .map((q, i) => (
                <span key={q.id}>
                  {i > 0 && ' + '}
                  <span className={`inf-term inf-term--${q.id}`}>
                    {q.p.toFixed(2)}·{units(q.cost)}
                  </span>
                </span>
              ))}{' '}
            = <b>{units(r.cost)} u</b>
          </p>
        </div>
        <table className="inf-table">
          <caption className="mono">Per-path figures (made up)</caption>
          <thead>
            <tr>
              <th scope="col">Path</th>
              <th scope="col">Share</th>
              <th scope="col">Latency</th>
              <th scope="col">Cost</th>
              <th scope="col">Quality</th>
            </tr>
          </thead>
          <tbody>
            {r.paths.map((q) => (
              <tr key={q.id} className={q.enabled ? '' : 'is-off'}>
                <th scope="row">
                  <i className={`inf-swatch inf-swatch--${q.id}`} aria-hidden="true" />
                  {ROUTE_LABEL[q.id]}
                </th>
                <td>{pct(q.p)}</td>
                <td>{ms(q.latency)}</td>
                <td>{units(q.cost)} u</td>
                <td>{pct(q.quality)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
