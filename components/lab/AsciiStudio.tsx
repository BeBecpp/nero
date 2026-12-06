'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AsciiEngine, AsciiParams, AsciiShape, AsciiMapping, RampName } from '@/lib/lab/ascii-engine';
import { useLabEnv } from '@/lib/lab/env';
import { Btn, Panel, Row, Seg, Slider, Toggle } from './controls';
import { Stage, type Poster, type StageState } from './Stage';

const DEFAULTS: AsciiParams = { shape: 'knot', mapping: 'luminance', ramp: 'classic', cellPx: 8, exposure: 0.95, gamma: 1, rim: true, playing: true };

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export default function AsciiStudio({ poster }: { poster: Poster }) {
  const env = useLabEnv();
  const host = useRef<HTMLDivElement>(null);
  const eng = useRef<AsciiEngine | null>(null);
  const live = useRef(false);
  const [state, setState] = useState<StageState>('poster');
  const [p, setP] = useState<AsciiParams>(DEFAULTS);
  const [grid, setGrid] = useState('');
  const [say, setSay] = useState('');

  useEffect(() => {
    if (!env.ready) return;
    if (!env.gl) {
      setState('fallback');
      return;
    }
    let dead = false;
    const initial = { ...DEFAULTS, playing: !env.reduced, cellPx: env.low ? 9 : DEFAULTS.cellPx };
    setP(initial);
    import('@/lib/lab/ascii-engine')
      .then(({ AsciiEngine }) => {
        if (dead || !host.current) return;
        const e = new AsciiEngine(host.current, initial, env.low);
        e.onFrame = () => {
          if (!live.current) {
            live.current = true;
            setState('live');
          }
        };
        eng.current = e;
        e.renderNow();
        const g = e.grid;
        setGrid(`${g.cols} × ${g.rows}`);
      })
      .catch(() => setState('fallback'));
    return () => {
      dead = true;
      eng.current?.dispose();
      eng.current = null;
      live.current = false;
    };
  }, [env.ready, env.gl, env.reduced, env.low]);

  const set = useCallback(<K extends keyof AsciiParams>(k: K, v: AsciiParams[K]) => {
    setP((prev) => ({ ...prev, [k]: v }));
    eng.current?.apply({ [k]: v } as Partial<AsciiParams>);
    if (k === 'cellPx' || k === 'ramp') {
      requestAnimationFrame(() => {
        const g = eng.current?.grid;
        if (g) setGrid(`${g.cols} × ${g.rows}`);
      });
    }
  }, []);

  const copy = useCallback(async () => {
    const t = eng.current?.text;
    if (!t) return;
    const ok = await copyText(t);
    const g = eng.current?.grid;
    setSay(ok ? `Copied a ${g?.cols ?? ''} × ${g?.rows ?? ''} frame as plain text.` : 'Copy failed — your browser blocked clipboard access.');
    setTimeout(() => setSay(''), 3200);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    const step = 0.12;
    if (e.key === 'ArrowLeft') eng.current?.rotateBy(-step, 0);
    else if (e.key === 'ArrowRight') eng.current?.rotateBy(step, 0);
    else if (e.key === 'ArrowUp') eng.current?.rotateBy(0, -step);
    else if (e.key === 'ArrowDown') eng.current?.rotateBy(0, step);
    else if (e.key === '+' || e.key === '=') eng.current?.zoom(1.08);
    else if (e.key === '-' || e.key === '_') eng.current?.zoom(1 / 1.08);
    else if (e.key === ' ') set('playing', !p.playing);
    else if (e.key.toLowerCase() === 'c') copy();
    else return;
    e.preventDefault();
  };

  const disabled = state !== 'live';

  return (
    <div className="xp">
      <Stage
        ref={host}
        poster={poster}
        state={state}
        label="ASCII Studio: a rotating 3D shape drawn in monospace characters. Drag or arrow keys rotate, pinch or plus and minus zoom, space pauses, C copies the frame."
        onKeyDown={onKey}
        className="xp-stage--ascii"
        overlay={
          <div className="xp-hud mono" aria-hidden="true">
            <span>{grid ? `${grid} cells` : 'booting…'}</span>
            <span>{p.mapping === 'depth' ? 'depth → glyph' : 'luminance → glyph'}</span>
          </div>
        }
      />
      <Panel
        foot={
          <Row>
            <Btn onClick={() => set('playing', !p.playing)} pressed={p.playing} disabled={disabled}>
              {p.playing ? 'Pause' : 'Play'}
            </Btn>
            <Btn onClick={copy} disabled={disabled}>
              Copy frame
            </Btn>
            <span className="sr-only" aria-live="polite">
              {say}
            </span>
            {say && (
              <span className="xp-toast mono" aria-hidden="true">
                copied ✓
              </span>
            )}
          </Row>
        }
      >
        <Seg<AsciiShape>
          label="Shape"
          value={p.shape}
          onChange={(v) => set('shape', v)}
          disabled={disabled}
          options={[
            { value: 'knot', label: 'Knot' },
            { value: 'signal', label: 'Signal' },
            { value: 'ico', label: 'Ico' },
            { value: 'gyroid', label: 'Gyroid' },
          ]}
        />
        <Seg<AsciiMapping>
          label="Mapping"
          value={p.mapping}
          onChange={(v) => set('mapping', v)}
          disabled={disabled}
          options={[
            { value: 'luminance', label: 'Luminance' },
            { value: 'depth', label: 'Depth' },
          ]}
        />
        <Seg<RampName>
          label="Glyph ramp"
          value={p.ramp}
          onChange={(v) => set('ramp', v)}
          disabled={disabled}
          options={[
            { value: 'classic', label: '.:=#@' },
            { value: 'bourke', label: '70 char' },
            { value: 'blocks', label: '░▒▓█' },
            { value: 'binary', label: '01' },
          ]}
        />
        <Slider label="Cell size" value={p.cellPx} min={5} max={16} step={0.5} onChange={(v) => set('cellPx', v)} format={(v) => `${v.toFixed(1)} px`} disabled={disabled} />
        <Slider label="Exposure" value={p.exposure} min={0.4} max={4} step={0.05} onChange={(v) => set('exposure', v)} disabled={disabled} />
        <Slider label="Gamma" value={p.gamma} min={0.3} max={1.4} step={0.02} onChange={(v) => set('gamma', v)} disabled={disabled} />
        <Toggle label="Vermilion rim light" hint="red texels become red glyphs" checked={p.rim} onChange={(v) => set('rim', v)} disabled={disabled} />
      </Panel>
    </div>
  );
}
