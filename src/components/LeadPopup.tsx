import { useEffect, useRef, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

const SEEN = 'd2d-lead-seen', JOINED = 'd2d-lead-joined';
const DAYS = 7;

/** A welcome offer that appears once (after a few seconds, on exit intent, or on mid-page scroll) and trades the Fresh Start Kit for an email. */
export default function LeadPopup() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState('');
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [emailed, setEmailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // retry an address that could not be saved earlier
    try {
      const pend = localStorage.getItem('d2d-lead-pending');
      if (pend) fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: pend, consent: true, source: 'welcome-popup-retry' }) }).then((r) => r.ok && localStorage.removeItem('d2d-lead-pending')).catch(() => {});
    } catch {}
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith('/tools/')) return; // never interrupt someone who is working with a file
    try {
      if (localStorage.getItem(JOINED)) return;
      const seen = Number(localStorage.getItem(SEEN) || 0);
      if (seen && Date.now() - seen < DAYS * 864e5) return;
    } catch {}
    let fired = false;
    const show = () => {
      if (fired) return; fired = true;
      supabase?.auth.getSession().then(({ data }) => {
        if (data.session) return;
        last.current = document.activeElement as HTMLElement;
        try { localStorage.setItem(SEEN, String(Date.now())); } catch {}
        setOpen(true);
      }) ?? (last.current = document.activeElement as HTMLElement, setOpen(true));
    };
    const timer = setTimeout(show, 14000);
    const exit = (e: MouseEvent) => { if (e.clientY <= 0) show(); };
    const scroll = () => { if (scrollY > document.documentElement.scrollHeight * 0.45) show(); };
    document.addEventListener('mouseleave', exit);
    addEventListener('scroll', scroll, { passive: true });
    return () => { clearTimeout(timer); document.removeEventListener('mouseleave', exit); removeEventListener('scroll', scroll); };
  }, []);

  const close = () => {
    setOpen(false);
    try { localStorage.setItem(SEEN, String(Date.now())); } catch {}
    last.current?.focus?.();
  };

  useEffect(() => {
    if (!open) return;
    const el = box.current!;
    const focusables = () => [...el.querySelectorAll<HTMLElement>('button, a[href], input, [tabindex="0"]')].filter((x) => !x.hasAttribute('hidden'));
    focusables()[0]?.focus();
    document.documentElement.classList.add('modal-open');
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = focusables(); if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); document.documentElement.classList.remove('modal-open'); };
  }, [open, done]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr('');
    const f = new FormData(e.currentTarget);
    if (f.get('website')) return;
    const mail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return setErr('Please enter a valid email.');
    if (!ok) return setErr('Please tick the box so we can email you the kit.');
    setBusy(true);
    let ref: string | null = null; try { ref = localStorage.getItem('d2d-ref'); } catch {}
    let saved = false;
    try {
      const r = await fetch('/api/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: mail, consent: true, source: 'welcome-popup', ref, website: String(f.get('website') || '') }) });
      if (r.ok) { const j = await r.json(); saved = !!j.saved; setEmailed(!!j.emailed); }
    } catch {}
    if (!saved && supabase) {
      // backup path: write straight to the database
      const { error } = await supabase.from('leads').insert({ email: mail, source: 'welcome-popup', ref, consent: true, consent_at: new Date().toISOString() });
      saved = !error || /duplicate|23505/i.test(error.message + (error.code ?? ''));
    }
    // never lock a visitor out of the kit; keep the address to retry later
    if (!saved) { try { localStorage.setItem('d2d-lead-pending', mail); } catch {} }
    try { localStorage.setItem(JOINED, '1'); localStorage.setItem('d2d-kit', '1'); localStorage.setItem('d2d-lead-email', mail); } catch {}
    setBusy(false); setDone(true);
  };

  if (!open) return null;
  return (
    <div className="welcome" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="lead__box" ref={box} role="dialog" aria-modal="true" aria-labelledby="lead-h">
        <button className="lead__x" onClick={close} aria-label="Close">✕</button>
        <div className="lead__orb" aria-hidden="true" />
        {!done ? (
          <>
            <span className="eyebrow">Free kit · sent to your email</span>
            <h2 id="lead-h" className="display">A simple plan for <em>your next 7 days.</em></h2>
            <p>The <b>7-Day Fresh Start Kit</b> is one small action a day for habits, focus, money and mood. Enter your email and we send you the full plan.</p>
            <ul className="lead__perks"><li>Full plan sent to your inbox, no card</li><li>We only write when something useful is new</li><li>Unsubscribe any time</li></ul>
            <form onSubmit={submit} noValidate>
              <label className="sr" htmlFor="lead-mail">Email</label>
              <input id="lead-mail" className="input" type="email" inputMode="email" autoComplete="email" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <label className="lead__ok"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> Email me the kit and updates. <a href="/privacy/" target="_blank" rel="noopener">Privacy</a></label>
              {err && <p className="notice notice--err" role="alert">{err}</p>}
              <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Email me the kit'} <span className="arrow" aria-hidden="true">→</span></button>
            </form>
            <button className="lead__no" onClick={close}>No thanks, I’ll just look around</button>
          </>
        ) : (
          <>
            <span className="eyebrow">{emailed ? 'Sent' : 'Saved'}</span>
            <h2 id="lead-h" className="display">{emailed ? <>Check your <em>inbox.</em></> : <>Your kit is <em>ready.</em></>}</h2>
            <p>{emailed ? `We sent the kit to ${email.trim().toLowerCase()}. If you do not see it in a minute, check spam or promotions. ` : 'We could not send the email just now, but your address is saved and you can open the kit here. '}A free account keeps your habits and plan on every device.</p>
            <a className="btn" href="/fresh-start/">Open my Fresh Start Kit <span className="arrow" aria-hidden="true">→</span></a>
            <a className="btn btn--ghost" data-guest href="/#join" onClick={close}>Create free account</a>
          </>
        )}
      </div>
    </div>
  );
}
