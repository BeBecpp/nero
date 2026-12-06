'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { BlackHoleEngine, BlackHoleParams, Quality, RenderStats } from '@/lib/lab/blackhole-engine';
import { useLabEnv } from '@/lib/lab/env';
import { Btn, Panel, Row, Seg, Slider, Toggle } from './controls';
import { Stage, type Poster, type StageState } from './Stage';

const MODE: Record<RenderStats['mode'], string> = {
  adaptive: 'adaptive',
  moving: 'coarse while moving',
  refined: 'refined',
  still: 'still',
};

export default function BlackHole({ poster }: { poster: Poster }) {
  const env = useLabEnv();
  const host = useRef<HTMLDivElement>(null);
  const eng = useRef<BlackHoleEngine | null>(null);
  const live = useRef(false);
  const [state, setState] = useState<StageState>('poster');
  const [stats, setStats] = useState<RenderStats | null>(null);
  const [p, setP] = useState<BlackHoleParams>({ inclination: 82, rs: 1.2, disk: true, sky: 'stars', quality: 'normal', playing: true });

  useEffect(() => {
    if (!env.ready) return;
    if (!env.gl) {
      setState('fallback');
      return;
    }
    let dead = false;
    const initial: BlackHoleParams = { inclination: 82, rs: 1.2, disk: true, sky: 'stars', quality: env.low ? 'draft' : 'normal', playing: !env.reduced };
    setP(initial);
    import('@/lib/lab/blackhole-engine')
      .then(({ BlackHoleEngine }) => {
        if (dead || !host.current) return;
        const e = new BlackHoleEngine(host.current, initial, env.low);
        e.onFrame = () => {
          if (!live.current) {
            live.current = true;
            setState('live');
          }
        };
        e.onInclination = (deg) => setP((prev) => ({ ...prev, inclination: Math.round(deg) }));
        e.onStats = setStats;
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

  const apply = useCallback((next: Partial<BlackHoleParams>) => {
    setP((prev) => ({ ...prev, ...next }));
    eng.current?.apply(next);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') eng.current?.orbit(-0.12, 0);
    else if (e.key === 'ArrowRight') eng.current?.orbit(0.12, 0);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const inc = Math.max(5, Math.min(89, p.inclination + (e.key === 'ArrowUp' ? -3 : 3)));
      apply({ inclination: inc });
    } else if (e.key === '+' || e.key === '=') eng.current?.zoom(1.08);
    else if (e.key === '-' || e.key === '_') eng.current?.zoom(1 / 1.08);
    else if (e.key === ' ') apply({ playing: !p.playing });
    else return;
    e.preventDefault();
  };

  const disabled = state !== 'live';
  const rin = 3 * p.rs;

  return (
    <div className="xp">
      <Stage
        ref={host}
        poster={poster}
        state={state}
        label="Black hole: gravitational lensing of a thin accretion disk around a Schwarzschild black hole. Drag or arrow keys to orbit and tilt, space pauses the disk."
        onKeyDown={onKey}
        overlay={
          <div className="xp-hud mono" aria-hidden="true">
            <span>
              i = {p.inclination}° · rₛ = {p.rs.toFixed(2)}
            </span>
            <span>ISCO 3rₛ = {rin.toFixed(2)}</span>
            {stats && (
              <span className="xp-hud__perf" data-mode={stats.mode}>
                {MODE[stats.mode]} · {Math.round(stats.scale * 100)}% res · {stats.steps} steps
              </span>
            )}
          </div>
        }
      />
      <Panel
        foot={
          <Row>
            <Btn onClick={() => apply({ playing: !p.playing })} pressed={p.playing} disabled={disabled}>
              {p.playing ? 'Pause disk' : 'Spin disk'}
            </Btn>
          </Row>
        }
      >
        <Slider label="Inclination" value={p.inclination} min={5} max={89} step={1} onChange={(v) => apply({ inclination: v })} format={(v) => `${Math.round(v)}° ${v > 75 ? '(near edge-on)' : v < 25 ? '(near face-on)' : ''}`} disabled={disabled} />
        <Slider label="Mass (rₛ)" value={p.rs} min={0.5} max={2.2} step={0.01} onChange={(v) => apply({ rs: v })} format={(v) => `${v.toFixed(2)} u`} disabled={disabled} />
        <Toggle label="Accretion disk" hint="thin disk from 3rₛ to 11 u" checked={p.disk} onChange={(v) => apply({ disk: v })} disabled={disabled} />
        <Seg<'stars' | 'grid'>
          label="Sky"
          value={p.sky}
          onChange={(v) => apply({ sky: v })}
          disabled={disabled}
          options={[
            { value: 'stars', label: 'Stars' },
            { value: 'grid', label: 'Grid' },
          ]}
        />
        <Seg<Quality>
          label="Step quality"
          value={p.quality}
          onChange={(v) => apply({ quality: v })}
          disabled={disabled}
          options={[
            { value: 'draft', label: 'Draft' },
            { value: 'normal', label: 'Normal' },
            { value: 'high', label: 'High', disabled: env.low },
          ]}
        />
        <p className="xp-panel__note">Turn the disk off and the sky to Grid to see how straight lines bend into rings near the photon sphere.</p>
        <p className="xp-panel__note">Resolution adapts to hold the frame rate (top right). Paused and still, it redraws once at full quality.</p>
      </Panel>
    </div>
  );
}
