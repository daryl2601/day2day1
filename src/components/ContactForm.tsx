import { useState } from 'react';
import { CONTACT } from '../lib/site';

export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'fallback'>('idle');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('website')) return; // honeypot
    const body = { name: String(f.get('name') || ''), email: String(f.get('email') || ''), message: String(f.get('message') || '') };
    setState('sending');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      if (r.ok) { window.location.href = '/thank-you'; return; }
      throw new Error('x');
    } catch {
      const href = `mailto:${CONTACT}?subject=${encodeURIComponent('Hello from ' + body.name)}&body=${encodeURIComponent(body.message + '\n\n' + body.email)}`;
      setState('fallback');
      window.location.href = href;
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="field"><label htmlFor="c-name">Your name</label><input id="c-name" className="input" name="name" required maxLength={80} autoComplete="name" /></div>
      <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" className="input" name="email" type="email" required maxLength={120} autoComplete="email" /></div>
      <div className="field"><label htmlFor="c-msg">How can we help?</label><textarea id="c-msg" className="input" name="message" required maxLength={2000} rows={5} /></div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
      {state === 'fallback' && <p role="status">Opening your email app instead. You can also write to {CONTACT}.</p>}
    </form>
  );
}
