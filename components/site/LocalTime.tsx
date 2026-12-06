'use client';

import { useEffect, useState } from 'react';

/** Live time where the site is built. Renders nothing until mounted (no hydration mismatch). */
export function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (!now) return <span className="ltime" aria-hidden="true" />;
  const hm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ulaanbaatar', hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  const h = parseInt(hm.slice(0, 2), 10);
  const mood = h >= 22 || h < 4 ? 'after hours — best time to build' : h < 7 ? 'too early, or too late' : '';
  return (
    <span className="ltime">
      <span className="ltime__dot" aria-hidden="true" />
      {hm} in Ulaanbaatar{mood && <em> · {mood}</em>}
    </span>
  );
}
