/**
 * Pointer input shared by the orbit-style experiments (ASCII, attractors,
 * black hole). Mouse, pen and touch take the same path:
 *
 * - deltas come from clientX/Y, not movementX/Y (iOS Safari reports 0 for
 *   touch movement), and the pointer is captured so a drag survives leaving
 *   the canvas;
 * - pointercancel / lostpointercapture end the drag, so a gesture the
 *   browser takes over (a vertical scroll on a phone) never leaves the
 *   experiment stuck in "dragging";
 * - two fingers pinch; on a trackpad, pinch arrives as ctrl+wheel.
 */
export type DragHandlers = {
  onStart?: () => void;
  /** Pixel deltas since the last move, with the host's rect for normalising. */
  onDrag: (dx: number, dy: number, rect: DOMRect) => void;
  /** Ratio of finger spread since the last move: > 1 spreads (zoom in). */
  onPinch?: (ratio: number) => void;
  onEnd?: () => void;
};

export function bindDrag(host: HTMLElement, h: DragHandlers) {
  const pts = new Map<number, { x: number; y: number }>();
  let spread = 0;
  const gap = () => {
    const [a, b] = Array.from(pts.values());
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  const down = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      host.setPointerCapture(e.pointerId);
    } catch {
      /* capture can fail for synthetic events; window-level moves still arrive via the host */
    }
    if (pts.size === 1) h.onStart?.();
    if (pts.size === 2) spread = gap();
  };
  const move = (e: PointerEvent) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (pts.size === 1) {
      if (dx || dy) h.onDrag(dx, dy, host.getBoundingClientRect());
    } else if (pts.size === 2 && h.onPinch) {
      const d = gap();
      if (spread > 0 && d > 0) h.onPinch(d / spread);
      spread = d;
    }
  };
  const up = (e: PointerEvent) => {
    if (!pts.delete(e.pointerId)) return;
    if (pts.size < 2) spread = 0;
    if (pts.size === 0) h.onEnd?.();
  };
  const wheel = (e: WheelEvent) => {
    // Only a trackpad pinch (ctrl+wheel). A plain wheel keeps scrolling the page.
    if (!e.ctrlKey || !h.onPinch) return;
    e.preventDefault();
    h.onPinch(Math.exp(-e.deltaY * 0.01));
  };

  host.addEventListener('pointerdown', down);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerup', up);
  host.addEventListener('pointercancel', up);
  host.addEventListener('lostpointercapture', up);
  host.addEventListener('wheel', wheel, { passive: false });
  return () => {
    host.removeEventListener('pointerdown', down);
    host.removeEventListener('pointermove', move);
    host.removeEventListener('pointerup', up);
    host.removeEventListener('pointercancel', up);
    host.removeEventListener('lostpointercapture', up);
    host.removeEventListener('wheel', wheel);
  };
}
