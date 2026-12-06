'use client';

import dynamic from 'next/dynamic';
import { getLab } from '@/content/lab';
import type { Poster } from './Stage';

/** Shown while an experiment's code downloads: its real poster frame, not a spinner. */
function Loading({ slug }: { slug: string }) {
  const poster = getLab(slug)!.poster;
  return (
    <div className="xp">
      <div className="xp-stage" data-state="poster">
        <div className="xp-stage__host">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="xp-stage__poster" src={poster.src} width={poster.width} height={poster.height} alt={poster.alt} decoding="async" />
        </div>
      </div>
      <aside className="xp-panel" aria-label="Controls">
        <p className="mono xp-panel__title">Controls</p>
        <p className="xp-panel__note">Loading the experiment…</p>
      </aside>
    </div>
  );
}

type Props = { poster: Poster };

const AsciiStudio = dynamic<Props>(() => import('./AsciiStudio'), { ssr: false, loading: () => <Loading slug="ascii" /> });
const Attractors = dynamic<Props>(() => import('./Attractors'), { ssr: false, loading: () => <Loading slug="attractors" /> });
const BlackHole = dynamic<Props>(() => import('./BlackHole'), { ssr: false, loading: () => <Loading slug="black-hole" /> });
const InferenceViz = dynamic<object>(() => import('./InferenceViz'), { ssr: false, loading: () => <Loading slug="inference" /> });
const GeometryPlayground = dynamic<object>(() => import('./GeometryPlayground'), { ssr: false, loading: () => <Loading slug="geometry" /> });

export function LabLoader({ slug }: { slug: string }) {
  const poster = getLab(slug)?.poster;
  if (!poster) return null;
  switch (slug) {
    case 'ascii':
      return <AsciiStudio poster={poster} />;
    case 'attractors':
      return <Attractors poster={poster} />;
    case 'black-hole':
      return <BlackHole poster={poster} />;
    case 'inference':
      return <InferenceViz />;
    case 'geometry':
      return <GeometryPlayground />;
    default:
      return null;
  }
}
