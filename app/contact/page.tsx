import type { Metadata } from 'next';
import '@/styles/rooms.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { ContactForm } from '@/components/contact/ContactForm';
import { CopyEmail } from '@/components/social/CopyEmail';
import { Elsewhere } from '@/components/social/Elsewhere';
import { identity } from '@/content/site';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({
  title: 'Contact',
  description: 'Reach Nero for collaborations, internships, research and startup conversations — email, GitHub, LinkedIn, Instagram, X, or a short message.',
  path: '/contact',
  image: { url: '/og-contact.jpg', width: 1200, height: 630, alt: 'Say hi to Nero — email and social handles' },
});

export default function ContactPage() {
  return (
    <section className="wrap contact">
      <div className="phead__meta mono contact__meta">
        <span><b>Contact</b> · say hi</span>
        <span>{identity.location} · replies in a few days</span>
      </div>
      <div className="contact__grid">
        <div className="contact__left">
          <h1 className="display contact__title">
            Say <span className="accent">hi</span>.
          </h1>
          <HandNote text="weird ideas welcome" seed={71} size={0.95} className="contact__note" />
          <p className="lede contact__lede">
            I&apos;m open to collaborations, internships, research and startup conversations — and to projects that don&apos;t fit a category yet.
          </p>
          <CopyEmail email={identity.email} />
          <dl className="contact__open">
            {identity.open.map((o) => (
              <div key={o.k}>
                <dt className="mono">{o.k}</dt>
                <dd>{o.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="contact__right">
          <p className="mono contact__formlabel">Or leave a note here</p>
          <ContactForm />
          <Bug pose="idle" width={92} className="contact__bug" />
          <p className="mono contact__fine">No phone number, on purpose.</p>
        </div>
      </div>
      <section className="contact__elsewhere" aria-labelledby="elsewhere">
        <Elsewhere />
      </section>
    </section>
  );
}
