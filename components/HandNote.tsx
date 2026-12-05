import { handArrow, handText } from '@/lib/hand';

type Arrow = { from: [number, number]; to: [number, number]; bow?: number; seed?: number; head?: number };

/** A handwritten annotation. Draws itself in when revealed (see RevealObserver). */
export function HandNote({
  text,
  seed = 7,
  size = 1,
  arrow,
  box,
  pad = 6,
  color = 'var(--signal)',
  strokeWidth = 2.2,
  className = '',
  label,
  draw = true,
}: {
  text: string;
  seed?: number;
  size?: number;
  arrow?: Arrow;
  box?: [number, number];
  pad?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
  label?: string;
  draw?: boolean;
}) {
  const t = handText(text, { seed, size });
  const w = box?.[0] ?? t.width + pad * 2;
  const h = box?.[1] ?? t.height + pad * 2;
  return (
    <svg
      className={`hand ${draw ? 'draw' : ''} ${className}`}
      viewBox={`0 0 ${w.toFixed(0)} ${h.toFixed(0)}`}
      width={Math.round(w)}
      height={Math.round(h)}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label ?? text}
    >
      <g transform={`translate(${pad} ${pad})`}>
        <path pathLength={1} d={t.d} />
      </g>
      {arrow && <path pathLength={1} d={handArrow(arrow.from, arrow.to, arrow)} />}
    </svg>
  );
}
