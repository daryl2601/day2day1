import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

interface Props { task: 'wheel' | 'whatsapp' | 'savings' | 'invoice' | 'sayit' | 'cv' | 'dinner' | 'kindnote'; label: string; topic?: string; goal?: string; tone?: string; onPick?: (item: string) => void; pickLabel?: string; }

/** Small AI helper. Works only when signed in; otherwise it nudges to sign in. Never shows which model is behind it. */
export default function AskDayo({ task, label, topic, goal, tone, onPick, pickLabel = 'Use this' }: Props) {
  const [items, setItems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [signed, setSigned] = useState<boolean | null>(null);
  useEffect(() => { supabase?.auth.getSession().then(({ data }) => setSigned(!!data.session)); }, []);
  async function run() {
    setBusy(true); setMsg(''); setItems([]);
    try {
      const token = (await supabase?.auth.getSession())?.data.session?.access_token;
      if (!token) { setMsg('Sign in (free) and Dayo can think this through for you.'); return; }
      const r = await fetch('/api/assist', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ task, topic, goal, tone }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.items?.length) setMsg('Dayo could not answer just now. Please try again in a moment.');
      else setItems(d.items);
    } catch { setMsg('Dayo could not be reached. Check your connection.'); } finally { setBusy(false); }
  }
  return (
    <div className="askdayo">
      <button type="button" className="btn btn--ghost" onClick={run} disabled={busy}>{busy ? 'Dayo is thinking…' : `✨ ${label}`}</button>
      {signed === false && !msg && <small className="hint">Free account needed for Dayo’s help. <a href="/login/">Sign in</a></small>}
      <div aria-live="polite">
        {msg && <p className="hint">{msg} {msg.startsWith('Sign in') && <a href="/login/">Sign in</a>}</p>}
        {items.length > 0 && <ul className="askdayo__list">{items.map((t, i) => <li key={i}><span>{t}</span><button type="button" className="chip" onClick={() => (onPick ? onPick(t) : navigator.clipboard?.writeText(t).then(() => setMsg('Copied.')).catch(() => setMsg('Select the text and copy it.')))}>{onPick ? pickLabel : 'Copy'}</button></li>)}</ul>}
      </div>
    </div>
  );
}
