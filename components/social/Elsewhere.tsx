import { HandNote } from '@/components/HandNote';
import { Magnetic } from '@/components/social/Magnetic';
import { SocialIcon } from '@/components/social/SocialIcon';
import { identity, primaryChannels, secondaryChannels, zevqora } from '@/content/site';

/** "Find me on the internet": the four main channels as magnetic glass tiles, Facebook quieter, ZEVQORA alongside. */
export function Elsewhere({ id = 'elsewhere', headingLevel = 2 }: { id?: string; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <div className="elsewhere">
      <div className="elsewhere__head">
        <H className="h2 elsewhere__title" id={id}>
          Find me on the <span className="accent">internet.</span>
        </H>
        <p className="mono elsewhere__aka">
          aka <b>{identity.name}</b> · {identity.aliases.map((a, i) => (
            <span key={a}>{i > 0 && ' · '}<b>{a}</b></span>
          ))}
        </p>
        <HandNote text="same nerd, every tab" seed={93} size={0.8} className="elsewhere__note" />
      </div>

      <ul className="elsewhere__grid" aria-labelledby={id}>
        {primaryChannels.map((c) => (
          <li key={c.id}>
            <a className="stile" href={c.href} target="_blank" rel="me noopener noreferrer">
              <span className="stile__path mono">~/{c.id}</span>
              <Magnetic className="stile__magnet">
                <SocialIcon icon={c.icon} className="sicon--lg" />
              </Magnetic>
              <span className="stile__label mono">{c.label}</span>
              <b className="stile__handle">{c.handle}</b>
              <span className="stile__note">{c.note}</span>
              <span className="stile__go" aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="elsewhere__more">
        {secondaryChannels.map((c) => (
          <a key={c.id} className="elsewhere__sec" href={c.href} target="_blank" rel="me noopener noreferrer">
            <SocialIcon icon={c.icon} />
            <span className="mono">Also on {c.label}</span>
            <b>{c.handle}</b>
            <span className="elsewhere__secnote">{c.note}</span>
            <span className="elsewhere__go" aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}

        <div className="zrow">
          <p className="zrow__who">
            <span className="mono">{identity.role} ·</span> <b>{zevqora.name}</b> <span className="zrow__tag">{zevqora.tagline}</span>
          </p>
          <ul className="zrow__links" aria-label={`${zevqora.name} channels`}>
            {zevqora.channels.map((c) => (
              <li key={c.id}>
                <Magnetic max={5}>
                  <a className="zchip" href={c.href} target="_blank" rel="noopener noreferrer" title={`${zevqora.name} on ${c.label}`}>
                    <SocialIcon icon={c.icon} />
                    <span className="sr-only">{`${zevqora.name} on ${c.label} (opens in a new tab)`}</span>
                  </a>
                </Magnetic>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
