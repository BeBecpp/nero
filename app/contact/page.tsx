import type { Metadata } from 'next';
import '@/styles/rooms.css';
import { Bug } from '@/components/Bug';
import { HandNote } from '@/components/HandNote';
import { ContactForm } from '@/components/contact/ContactForm';
import { channels } from '@/content/site';
import { pageMeta } from '@/lib/meta';

export const metadata: Metadata = pageMeta({ title: 'Contact', description: 'Say hi to Nero — GitHub, X, or a short message.', path: '/contact' });

export default function ContactPage() {
  const live = channels.filter((c) => c.status === 'verified');
  return (
    <section className="wrap contact">
      <div className="phead__meta mono contact__meta">
        <span><b>Contact</b> · say hi</span>
        <span>Mongolia · replies in a few days</span>
      </div>
      <div className="contact__grid">
        <div className="contact__left">
          <h1 className="display contact__title">
            Say <span className="accent">hi</span>.
          </h1>
          <HandNote text="weird ideas welcome" seed={71} size={0.95} className="contact__note" />
          <ul className="contact__ch" aria-label="Channels">
            {live.map((c) => (
              <li key={c.id}>
                <a href={c.href} rel="me noopener">
                  <span className="mono">{c.label}</span>
                  <b>{c.handle}</b>
                  <span className="contact__go" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mono contact__fine">Email and LinkedIn appear here once confirmed. No phone, on purpose.</p>
        </div>
        <div className="contact__right">
          <ContactForm />
          <Bug pose="idle" width={92} className="contact__bug" />
        </div>
      </div>
    </section>
  );
}
