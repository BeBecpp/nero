'use client';

import { useState } from 'react';

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; msg: string };
type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

function validate(d: { name: string; email: string; message: string }): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = 'At least 2 characters.';
  else if (d.name.length > 80) e.name = 'At most 80 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || d.email.length > 160) e.email = 'That doesn’t look like an email address.';
  if (d.message.trim().length < 20) e.message = `A little more, please — ${Math.max(0, 20 - d.message.trim().length)} more characters.`;
  else if (d.message.length > 4000) e.message = 'At most 4,000 characters.';
  return e;
}

/** Posts JSON to the unchanged /api/contact route (zod validation, honeypot `company`, 4/hour rate limit). */
export function ContactForm() {
  const [d, setD] = useState({ name: '', email: '', message: '', company: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>({ kind: 'idle' });

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(d);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`c-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      if (res.ok) return setState({ kind: 'sent' });
      if (res.status === 429) return setState({ kind: 'error', msg: 'BUG says slow down — that’s a few messages this hour. Try again later, or use GitHub or X.' });
      if (res.status === 503) return setState({ kind: 'error', msg: 'The mailbox isn’t connected on this deployment yet. GitHub or X will reach me.' });
      if (res.status === 400) return setState({ kind: 'error', msg: 'Something in the form didn’t pass the server’s checks. Please look it over.' });
      setState({ kind: 'error', msg: 'The server tripped over something. Nothing was sent — please try again.' });
    } catch {
      setState({ kind: 'error', msg: 'Couldn’t reach the server. Check your connection and try again.' });
    }
  };

  if (state.kind === 'sent')
    return (
      <div className="cform__sent" role="status">
        <p className="h3">Got it. Thank you.</p>
        <p className="mono">Message received — I read everything, usually within a few days.</p>
      </div>
    );

  const field = (k: 'name' | 'email' | 'message', label: string, type = 'text') => (
    <div className={`cform__f ${errors[k] ? 'is-bad' : ''}`}>
      <label htmlFor={`c-${k}`} className="mono">{label}</label>
      {k === 'message' ? (
        <textarea id={`c-${k}`} name={k} rows={5} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `c-${k}-e` : undefined} maxLength={4000} required />
      ) : (
        <input id={`c-${k}`} name={k} type={type} autoComplete={k === 'email' ? 'email' : 'name'} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `c-${k}-e` : undefined} required />
      )}
      {errors[k] && <p className="cform__err mono" id={`c-${k}-e`}>{errors[k]}</p>}
    </div>
  );

  return (
    <form className="cform" onSubmit={submit} noValidate>
      {field('name', 'Your name')}
      {field('email', 'Email', 'email')}
      {field('message', 'What are we building?')}
      <div className="cform__hp" aria-hidden="true">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" value={d.company} onChange={(e) => setD({ ...d, company: e.target.value })} />
      </div>
      <div className="cform__foot">
        <button className="btn" type="submit" disabled={state.kind === 'sending'}>{state.kind === 'sending' ? 'Sending…' : 'Send it'}</button>
        <p className="mono cform__fine">Stored only to reply. No newsletter, ever.</p>
      </div>
      <p className="cform__status" role="status" aria-live="polite">{state.kind === 'error' ? state.msg : ''}</p>
    </form>
  );
}
