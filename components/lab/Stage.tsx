'use client';

import { forwardRef, type KeyboardEventHandler, type ReactNode } from 'react';

export type StageState = 'poster' | 'live' | 'fallback';
export type Poster = { src: string; width: number; height: number; alt: string };

/**
 * The experiment viewport. The poster is a real frame captured from the
 * experiment; it stays until the live renderer has drawn, and stays (with a
 * note) if the renderer cannot start.
 */
export const Stage = forwardRef<
  HTMLDivElement,
  {
    poster: Poster;
    state: StageState;
    label: string;
    fallback?: string;
    children?: ReactNode;
    overlay?: ReactNode;
    className?: string;
    onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
  }
>(function Stage({ poster, state, label, fallback, children, overlay, className = '', onKeyDown }, ref) {
  return (
    <div className={`xp-stage ${className}`} data-state={state}>
      <div
        ref={ref}
        className="xp-stage__host"
        tabIndex={state === 'live' ? 0 : -1}
        role="application"
        aria-roledescription="interactive visualisation"
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="xp-stage__poster" src={poster.src} width={poster.width} height={poster.height} alt={state === 'live' ? '' : poster.alt} decoding="async" />
        {children}
      </div>
      {overlay}
      {state === 'fallback' && (
        <p className="xp-stage__fallback mono" role="status">
          {fallback ?? 'Still frame — this experiment needs WebGL 2, which is not available here.'}
        </p>
      )}
    </div>
  );
});
