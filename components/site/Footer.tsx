import Link from 'next/link';
import { HandNote } from '@/components/HandNote';
import { LocalTime } from '@/components/site/LocalTime';
import { SocialIcon } from '@/components/social/SocialIcon';
import { channels, contactNav, identity, primaryNav, secondaryNav } from '@/content/site';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__sign">
          <p className="display">
            Let&apos;s build something <span>weird.</span>
          </p>
          <p>
            Collaborations, internships, research, startups — or an idea that doesn&apos;t fit a category yet. <Link className="link" href="/contact">Say hi →</Link>
          </p>
          <p className="foot__mailline">
            <span className="mono">or write to</span>{' '}
            <a className="foot__mail" href={`mailto:${identity.email}`}>
              {identity.email}
            </a>
          </p>
        </div>
        <div className="foot__cols">
          <div>
            <h2 className="mono">Rooms</h2>
            <ul>
              {[...primaryNav, ...secondaryNav, contactNav].map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mono">Elsewhere</h2>
            <ul className="foot__social" aria-label="Social profiles">
              {channels.map((c) => (
                <li key={c.id}>
                  <a href={c.href} target="_blank" rel="me noopener noreferrer" title={`${c.label} · ${c.handle}`}>
                    <SocialIcon icon={c.icon} />
                    <span className="sr-only">{`${c.label} (opens in a new tab)`}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ul>
              <li>
                <a href="https://github.com/BeBecpp/nero" target="_blank" rel="noreferrer" className="ext">
                  This site&apos;s source
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="foot__base mono">
          <p>
            © 2026 Nero · built by hand in Mongolia · set in Bricolage Grotesque, Geist &amp; IBM Plex Mono · no trackers · press <kbd>`</kbd>
            <br />
            <LocalTime />
          </p>
          <HandNote text="still building." seed={41} size={1} className="foot__note" />
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="foot__bug" src="/brand/bug-sticker-asleep.svg" alt="" width="110" height="110" loading="lazy" />
    </footer>
  );
}
