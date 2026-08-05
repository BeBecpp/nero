'use client';

import { FormEvent, useState } from 'react';
import { socialLinks } from '@/lib/data';

export default function Contact() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('sending');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const body = Object.fromEntries(form.entries());

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      setState(response.ok ? 'sent' : 'error');
      if (response.ok) formElement.reset();
    } catch {
      setState('error');
    }
  }

  return (
    <section className="page contact-page">
      <div className="page-intro contact-intro">
        <span>CONTACT / DIRECT LINE</span>
        <h1>Let&apos;s build something<br /><em>worth showing.</em></h1>
        <p>
          Project collaborations, AI and robotics work, defensive-security opportunities, internships, international programs, speaking, and serious technical ideas.
        </p>
      </div>

      <div className="contact-grid">
        <form onSubmit={submit}>
          <input name="company" tabIndex={-1} autoComplete="off" className="trap" aria-hidden="true" />
          <label>
            Name
            <input name="name" required minLength={2} autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Your message
            <textarea name="message" required minLength={20} rows={7} placeholder="Tell me what you are building, the timeline, and where I can help." />
          </label>
          <button className="button primary" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          {state === 'sent' && <p className="success">Message saved. I&apos;ll read it soon.</p>}
          {state === 'error' && <p className="error">The form is not ready yet. Email me directly at bayarbayasgalanbb@gmail.com.</p>}
        </form>

        <aside className="direct-contact">
          <span>LINKS &amp; CONTACT</span>
          {socialLinks.map((link) => (
            <a
              href={link.url}
              key={link.name}
              target={link.url.startsWith('http') ? '_blank' : undefined}
              rel={link.url.startsWith('http') ? 'noreferrer' : undefined}
            >
              <small>{link.name}</small>
              <strong>{link.handle}</strong>
              <b>↗</b>
            </a>
          ))}
        </aside>
      </div>
    </section>
  );
}
