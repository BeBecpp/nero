'use client';

import { useEffect, useState } from 'react';

const bootLines = [
  '[ OK ] Project archive indexed',
  '[ OK ] AI + security workspace online',
  '[ OK ] Robotics systems connected',
  '[ OK ] Achievements and credentials loaded',
  '[ OK ] Founder portfolio ready',
];

export function BootTerminal() {
  const [visible, setVisible] = useState(true);
  const [lineCount, setLineCount] = useState(0);

  useEffect(() => {
    const alreadyBooted = window.sessionStorage.getItem('nero-founder-portfolio-booted');
    if (alreadyBooted) {
      setVisible(false);
      return;
    }

    const interval = window.setInterval(() => {
      setLineCount((current) => Math.min(current + 1, bootLines.length));
    }, 180);

    const timeout = window.setTimeout(() => {
      window.sessionStorage.setItem('nero-founder-portfolio-booted', 'true');
      setVisible(false);
    }, 1550);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, []);

  function skipBoot() {
    window.sessionStorage.setItem('nero-founder-portfolio-booted', 'true');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="boot" role="dialog" aria-label="Portfolio boot sequence">
      <div className="boot-window" aria-live="polite">
        <div className="boot-bar">
          <span>NERO_TERMINAL / FOUNDER_PORTFOLIO</span>
          <button type="button" onClick={skipBoot}>SKIP</button>
        </div>
        <div className="boot-body">
          <p className="boot-command">nero@darkhan:~$ ./open_portfolio.sh</p>
          {bootLines.slice(0, lineCount).map((line) => <p key={line} className="boot-line">{line}</p>)}
          <span className="boot-cursor" aria-hidden="true">_</span>
        </div>
      </div>
    </div>
  );
}
