export type BugPose = 'idle' | 'typing' | 'found' | 'asleep';

/** BUG, the companion. `sticker` = die-cut, safe on black. Decorative unless given a label. */
export function Bug({ pose = 'idle', sticker = true, className = '', label, width = 88 }: { pose?: BugPose; sticker?: boolean; className?: string; label?: string; width?: number }) {
  const file = sticker ? (pose === 'idle' ? 'bug-sticker' : `bug-sticker-${pose}`) : `bug-${pose}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/brand/${file}.svg`} alt={label ?? ''} width={width} height={width} className={`bug ${className}`} loading="lazy" decoding="async" />
  );
}
