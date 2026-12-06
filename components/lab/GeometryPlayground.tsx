'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { delaunay, hull, lloyd, triangleAt, voronoi, type Pt, type Rect } from '@/lib/lab/geometry';
import { rng, useLabEnv } from '@/lib/lab/env';
import { Btn, Panel, Row, Toggle } from './controls';

const MAX = 400;
type Layers = { points: boolean; delaunay: boolean; voronoi: boolean; hull: boolean; circle: boolean };

function css(name: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function randomPoints(n: number, w: number, h: number, seed: number): Pt[] {
  const r = rng(seed);
  const m = 24;
  return Array.from({ length: n }, () => ({ x: m + r() * (w - 2 * m), y: m + r() * (h - 2 * m) }));
}

export default function GeometryPlayground() {
  const env = useLabEnv(false);
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [pts, setPts] = useState<Pt[]>([]);
  const [layers, setLayers] = useState<Layers>({ points: true, delaunay: true, voronoi: true, hull: true, circle: true });
  const [hover, setHover] = useState<Pt | null>(null);
  const [cursor, setCursor] = useState<Pt | null>(null);
  const [focused, setFocused] = useState(false);
  const [relaxing, setRelaxing] = useState(false);
  const [seed, setSeed] = useState(3);
  const [say, setSay] = useState('');
  const drag = useRef<number | null>(null);
  const prevSize = useRef({ w: 0, h: 0 });

  // size + rescale points proportionally when the stage resizes
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      const p = prevSize.current;
      if (p.w && p.h && (p.w !== w || p.h !== h)) setPts((old) => old.map((q) => ({ x: (q.x / p.w) * w, y: (q.y / p.h) * h })));
      prevSize.current = { w, h };
      setSize({ w, h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current || !size.w || !size.h) return;
    seeded.current = true;
    setPts(randomPoints(size.w < 500 ? 22 : 38, size.w, size.h, 3));
  }, [size.w, size.h]);

  const rect: Rect = useMemo(() => ({ x0: 0, y0: 0, x1: size.w, y1: size.h }), [size]);
  const tris = useMemo(() => delaunay(pts), [pts]);
  const hullIdx = useMemo(() => hull(pts), [pts]);
  const cells = useMemo(() => voronoi(pts, tris, rect), [pts, tris, rect]);
  const probe = hover ?? (focused ? cursor : null);
  const hot = useMemo(() => (probe ? triangleAt(probe, pts, tris) : null), [probe, pts, tris]);

  // draw
  useEffect(() => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(size.w * dpr);
    c.height = Math.round(size.h * dpr);
    const g = c.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size.w, size.h);
    const text = css('--text', '#f1eee7');
    const signal = css('--signal', '#ff6949');
    const muted = css('--muted', '#8f8f94');

    if (layers.voronoi) {
      g.strokeStyle = muted;
      g.globalAlpha = 0.55;
      g.lineWidth = 1;
      g.setLineDash([3, 4]);
      for (const cell of cells) {
        if (cell.length < 3) continue;
        g.beginPath();
        cell.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
        g.closePath();
        g.stroke();
      }
      g.setLineDash([]);
      g.globalAlpha = 1;
    }
    if (layers.delaunay) {
      g.strokeStyle = text;
      g.globalAlpha = 0.42;
      g.lineWidth = 1;
      g.beginPath();
      for (const t of tris) {
        const a = pts[t.a], b = pts[t.b], cc = pts[t.c];
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.lineTo(cc.x, cc.y);
        g.closePath();
      }
      g.stroke();
      g.globalAlpha = 1;
    }
    if (layers.circle && hot) {
      const a = pts[hot.a], b = pts[hot.b], cc = pts[hot.c];
      g.fillStyle = signal;
      g.globalAlpha = 0.12;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.lineTo(cc.x, cc.y);
      g.closePath();
      g.fill();
      g.globalAlpha = 0.9;
      g.strokeStyle = signal;
      g.setLineDash([5, 5]);
      g.lineWidth = 1.25;
      g.beginPath();
      g.arc(hot.cx, hot.cy, Math.sqrt(hot.r2), 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.arc(hot.cx, hot.cy, 2.5, 0, Math.PI * 2);
      g.fillStyle = signal;
      g.fill();
      g.globalAlpha = 1;
    }
    if (layers.hull && hullIdx.length >= 2) {
      g.strokeStyle = signal;
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.beginPath();
      hullIdx.forEach((i, k) => (k ? g.lineTo(pts[i].x, pts[i].y) : g.moveTo(pts[i].x, pts[i].y)));
      g.closePath();
      g.stroke();
    }
    if (layers.points) {
      pts.forEach((q, i) => {
        g.beginPath();
        g.arc(q.x, q.y, drag.current === i ? 5 : 3.2, 0, Math.PI * 2);
        g.fillStyle = drag.current === i ? signal : text;
        g.fill();
      });
    }
    if (focused && cursor) {
      g.strokeStyle = signal;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(cursor.x - 9, cursor.y);
      g.lineTo(cursor.x + 9, cursor.y);
      g.moveTo(cursor.x, cursor.y - 9);
      g.lineTo(cursor.x, cursor.y + 9);
      g.stroke();
    }
  }, [size, pts, tris, hullIdx, cells, layers, hot, focused, cursor]);

  // Lloyd relaxation animation
  useEffect(() => {
    if (!relaxing) return;
    let raf = 0;
    let steps = 0;
    const step = () => {
      setPts((old) => {
        const t = delaunay(old);
        return lloyd(old, voronoi(old, t, rect), 0.35);
      });
      steps++;
      if (steps < 90) raf = requestAnimationFrame(step);
      else setRelaxing(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [relaxing, rect]);

  const local = (e: { clientX: number; clientY: number }): Pt => {
    const r = host.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const nearest = useCallback(
    (q: Pt, within = Infinity) => {
      let best = -1;
      let bd = within * within;
      pts.forEach((p, i) => {
        const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      return best;
    },
    [pts],
  );
  const add = (q: Pt) => {
    if (pts.length >= MAX) {
      setSay(`Limit of ${MAX} points reached.`);
      return -1;
    }
    if (nearest(q, 3) >= 0) return -1;
    setPts((old) => [...old, q]);
    return pts.length;
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const q = local(e);
    const i = nearest(q, e.pointerType === 'touch' ? 20 : 11);
    host.current?.setPointerCapture(e.pointerId);
    if (i >= 0) drag.current = i;
    else {
      const j = add(q);
      drag.current = j >= 0 ? j : null;
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const q = local(e);
    if (drag.current !== null) {
      const i = drag.current;
      const x = Math.max(1, Math.min(size.w - 1, q.x));
      const y = Math.max(1, Math.min(size.h - 1, q.y));
      setPts((old) => old.map((p, k) => (k === i ? { x, y } : p)));
    }
    if (e.pointerType !== 'touch') setHover(q);
  };
  const onUp = () => {
    drag.current = null;
  };

  const onKey = (e: React.KeyboardEvent) => {
    const c = cursor ?? { x: size.w / 2, y: size.h / 2 };
    const s = e.shiftKey ? 32 : 8;
    const move = (dx: number, dy: number) => setCursor({ x: Math.max(0, Math.min(size.w, c.x + dx)), y: Math.max(0, Math.min(size.h, c.y + dy)) });
    if (e.key === 'ArrowLeft') move(-s, 0);
    else if (e.key === 'ArrowRight') move(s, 0);
    else if (e.key === 'ArrowUp') move(0, -s);
    else if (e.key === 'ArrowDown') move(0, s);
    else if (e.key === 'Enter' || e.key === ' ') {
      if (add(c) >= 0) setSay(`Point added at ${Math.round(c.x)}, ${Math.round(c.y)}.`);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      const i = nearest(c);
      if (i >= 0) {
        setPts((old) => old.filter((_, k) => k !== i));
        setSay('Nearest point removed.');
      }
    } else if (e.key.toLowerCase() === 'l') relaxOnce();
    else return;
    e.preventDefault();
  };

  const relaxOnce = () => setPts((old) => lloyd(old, voronoi(old, delaunay(old), rect), 1));
  const random = () => {
    const s = seed + 1;
    setSeed(s);
    setPts(randomPoints(size.w < 500 ? 24 : 40, size.w, size.h, s));
    setSay(`New random set, seed ${s}.`);
  };
  const toggle = (k: keyof Layers) => (v: boolean) => setLayers((l) => ({ ...l, [k]: v }));

  const n = pts.length;
  const T = tris.length;
  const h = hullIdx.length;
  const euler = n >= 3 && T > 0 ? 2 * n - h - 2 : null;

  return (
    <div className="xp">
      <div className="xp-stage xp-stage--geo" data-state="live">
        <div
          ref={host}
          className="xp-stage__host geo-host"
          tabIndex={0}
          role="application"
          aria-roledescription="geometry canvas"
          aria-label="Geometry playground. Click or tap to add a point, drag to move it. With the keyboard: arrow keys move a cursor, Enter adds a point, Delete removes the nearest one, L relaxes."
          aria-describedby="geo-counts"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={() => setHover(null)}
          onKeyDown={onKey}
          onFocus={() => {
            setFocused(true);
            if (!cursor) setCursor({ x: size.w / 2, y: size.h / 2 });
          }}
          onBlur={() => setFocused(false)}
        >
          <canvas ref={canvas} className="geo-canvas" aria-hidden="true" />
        </div>
        <div className="xp-hud mono" id="geo-counts">
          <span>
            n = {n} · T = {T} · h = {h}
          </span>
          <span>{euler === null ? 'add 3+ points' : `2n − h − 2 = ${euler} ${euler === T ? '✓' : '≠ T'}`}</span>
        </div>
      </div>
      <Panel
        title="Layers"
        foot={
          <Row>
            <Btn onClick={random}>Random</Btn>
            <Btn onClick={() => (env.reduced ? relaxOnce() : setRelaxing(true))} disabled={n < 2 || relaxing}>
              {relaxing ? 'Relaxing…' : 'Relax'}
            </Btn>
            <Btn onClick={relaxOnce} disabled={n < 2}>
              Step
            </Btn>
            <Btn
              onClick={() => {
                setPts([]);
                setSay('Cleared.');
              }}
            >
              Clear
            </Btn>
            <span className="sr-only" aria-live="polite">
              {say}
            </span>
          </Row>
        }
      >
        <Toggle label="Points" checked={layers.points} onChange={toggle('points')} />
        <Toggle label="Delaunay triangulation" hint="Bowyer–Watson" checked={layers.delaunay} onChange={toggle('delaunay')} />
        <Toggle label="Voronoi cells" hint="the dual" checked={layers.voronoi} onChange={toggle('voronoi')} />
        <Toggle label="Convex hull" hint="monotone chain" checked={layers.hull} onChange={toggle('hull')} />
        <Toggle label="Empty circle" hint="hover a triangle" checked={layers.circle} onChange={toggle('circle')} />
        <dl className="geo-stats">
          <div>
            <dt className="mono">points</dt>
            <dd>{n}</dd>
          </div>
          <div>
            <dt className="mono">triangles</dt>
            <dd>{T}</dd>
          </div>
          <div>
            <dt className="mono">hull</dt>
            <dd>{h}</dd>
          </div>
          <div>
            <dt className="mono">cells</dt>
            <dd>{cells.filter((c) => c.length >= 3).length}</dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}
