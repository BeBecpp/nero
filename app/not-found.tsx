import Link from 'next/link';
import '@/styles/rooms.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';

const ART = String.raw`
 _  _    ___   _  _
| || |  / _ \ | || |
| || |_| | | || || |_
|__   _| |_| ||__   _|
   |_|  \___/    |_|
`;

export default function NotFound() {
  return (
    <section className="wrap nf">
      <pre className="nf__art" aria-hidden="true">{ART}</pre>
      <div className="nf__copy">
        <p className="mono nf__k">Error 404 · page not found</p>
        <h1 className="display nf__title">
          BUG ate <span className="accent">this</span> page.
        </h1>
        <p className="lede">Or it never existed. Either way, it’s not here. Try one of these — or press <kbd>`</kbd> and type <code>ls</code>.</p>
        <ul className="nf__links">
          <li><Link href="/">Home</Link></li>
          <li><Link href="/work">Work</Link></li>
          <li><Link href="/story">Story</Link></li>
          <li><Link href="/proof">Proof</Link></li>
          <li><Link href="/lab">Lab</Link></li>
        </ul>
      </div>
      <div className="nf__bug">
        <Bug pose="found" width={150} label="BUG, looking suspiciously pleased" />
        <HandNote text="not me. probably." seed={81} size={1} className="nf__note" />
      </div>
    </section>
  );
}
