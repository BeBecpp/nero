'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AttractorEngine, AttractorParams } from '@/lib/lab/attractor-engine';
import { SYSTEMS, defaults, type SystemId } from '@/lib/lab/attractors';
import { useLabEnv } from '@/lib/lab/env';
import { Btn, Panel, Row, Seg, Slider } from './controls';
import { Stage, type Poster, type StageState } from './Stage';

const COUNTS = [2000, 6000, 12000];

export default function Attractors({ poster }: { poster: Poster }) {
  const env = useLabEnv();
  const host = useRef<HTMLDivElement>(null);
  const eng = useRef<AttractorEngine | null>(null);
  const live = useRef(false);
  const [state, setState] = useState<StageState>('poster');
  const [p, setP] = useState<AttractorParams>({ system: 'lorenz', values: defaults(SYSTEMS.lorenz), count: 6000, timeScale: 1, trail: 0.86, seed: 7, start: 'spread', playing: true });
  const [say, setSay] = useState('');

  useEffect(() => {
    if (!env.ready) return;
    if (!env.gl) {
      setState('fallback');
      return;
    }
    let dead = false;
    const initial: AttractorParams = { system: 'lorenz', values: defaults(SYSTEMS.lorenz), count: env.low ? 2000 : 6000, timeScale: 1, trail: 0.86, seed: 7, start: 'spread', playing: !env.reduced };
    setP(initial);
    import('@/lib/lab/attractor-engine')
      .then(({ AttractorEngine }) => {
        if (dead || !host.current) return;
        const e = new AttractorEngine(host.current, initial);
        e.onFrame = () => {
          if (!live.current) {
            live.current = true;
            setState('live');
          }
        };
        eng.current = e;
        e.renderNow();
      })
      .catch(() => setState('fallback'));
    return () => {
      dead = true;
      eng.current?.dispose();
      eng.current = null;
      live.current = false;
    };
  }, [env.ready, env.gl, env.reduced, env.low]);

  const apply = useCallback((next: Partial<AttractorParams>) => {
    setP((prev) => ({ ...prev, ...next }));
    eng.current?.apply(next);
  }, []);

  const sys = SYSTEMS[p.system];
  const setSystem = (id: SystemId) => {
    const values = defaults(SYSTEMS[id]);
    apply({ system: id, values });
    setSay(`${SYSTEMS[id].name} attractor, default parameters.`);
  };
  const setValue = (key: string, v: number) => apply({ values: { ...p.values, [key]: v } });
  const reseed = () => {
    const seed = (p.seed * 48271 + 11) % 2147483647 || 1;
    apply({ seed });
    setSay(`Re-seeded: seed ${seed}.`);
  };
  const resetParams = () => {
    apply({ values: defaults(sys) });
    setSay('Parameters reset.');
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') eng.current?.orbit(-0.1, 0);
    else if (e.key === 'ArrowRight') eng.current?.orbit(0.1, 0);
    else if (e.key === 'ArrowUp') eng.current?.orbit(0, -0.08);
    else if (e.key === 'ArrowDown') eng.current?.orbit(0, 0.08);
    else if (e.key === '+' || e.key === '=') eng.current?.zoom(1.08);
    else if (e.key === '-' || e.key === '_') eng.current?.zoom(1 / 1.08);
    else if (e.key === ' ') apply({ playing: !p.playing });
    else if (e.key.toLowerCase() === 'r') reseed();
    else return;
    e.preventDefault();
  };

  const disabled = state !== 'live';
  const fmt = (v: number) => (Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(3));

  return (
    <div className="xp">
      <Stage
        ref={host}
        poster={poster}
        state={state}
        label={`Strange attractors: ${sys.name} system as a particle cloud. Drag or arrow keys to orbit, pinch or plus and minus to zoom, space pauses, R re-seeds.`}
        onKeyDown={onKey}
        overlay={
          <div className="xp-hud mono" aria-hidden="true">
            <span>
              {sys.name} · {p.count.toLocaleString('en')} particles
            </span>
            <span>RK4 · seed {p.seed}</span>
          </div>
        }
      />
      <Panel
        foot={
          <Row>
            <Btn onClick={() => apply({ playing: !p.playing })} pressed={p.playing} disabled={disabled}>
              {p.playing ? 'Pause' : 'Play'}
            </Btn>
            <Btn onClick={reseed} disabled={disabled}>
              Re-seed
            </Btn>
            <Btn onClick={resetParams} disabled={disabled}>
              Reset
            </Btn>
            <span className="sr-only" aria-live="polite">
              {say}
            </span>
          </Row>
        }
      >
        <Seg<SystemId>
          label="System"
          value={p.system}
          onChange={setSystem}
          disabled={disabled}
          options={[
            { value: 'lorenz', label: 'Lorenz' },
            { value: 'aizawa', label: 'Aizawa' },
            { value: 'thomas', label: 'Thomas' },
          ]}
        />
        {sys.params.map((q) => (
          <Slider key={`${sys.id}-${q.key}`} label={q.label} value={p.values[q.key] ?? q.value} min={q.min} max={q.max} step={q.step} onChange={(v) => setValue(q.key, v)} format={fmt} disabled={disabled} />
        ))}
        <Seg<string>
          label="Particles"
          value={String(p.count)}
          onChange={(v) => apply({ count: parseInt(v, 10) })}
          disabled={disabled}
          options={COUNTS.map((c) => ({ value: String(c), label: `${c / 1000}k`, disabled: env.low && c > 6000 }))}
        />
        <Seg<'spread' | 'cube'>
          label="Start"
          value={p.start}
          onChange={(v) => {
            apply({ start: v });
            setSay(v === 'cube' ? 'All particles start in one tiny cube. Watch them separate.' : 'Particles start spread along the attractor.');
          }}
          disabled={disabled}
          options={[
            { value: 'spread', label: 'On attractor' },
            { value: 'cube', label: 'Tiny cube' },
          ]}
        />
        <Slider label="Time scale" value={p.timeScale} min={0.1} max={3} step={0.05} onChange={(v) => apply({ timeScale: v })} format={(v) => `${v.toFixed(2)}×`} disabled={disabled} />
        <Slider label="Trail" value={p.trail} min={0} max={0.97} step={0.01} onChange={(v) => apply({ trail: v })} format={(v) => (v < 0.01 ? 'off' : `${Math.round(v * 100)}%`)} disabled={disabled} />
      </Panel>
    </div>
  );
}
