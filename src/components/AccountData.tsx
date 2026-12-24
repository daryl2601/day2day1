import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

/** Export everything we hold about you, or delete your account. Works for guests too (device data only). */
export default function AccountData() {
  const [email, setEmail] = useState<string | null>(null);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { supabase?.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null)); }, []);

  const exportData = async () => {
    setMsg('');
    const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), site: 'day2day.fun' };
    const local: Record<string, unknown> = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (/^d2d/.test(k)) { const v = localStorage.getItem(k); try { local[k] = JSON.parse(v ?? 'null'); } catch { local[k] = v; } } } } catch {}
    out.onThisDevice = local;
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        out.account = { email: data.session.user.email, created: data.session.user.created_at, profile: data.session.user.user_metadata };
        const r = await supabase.from('user_state').select('data, updated_at').eq('user_id', data.session.user.id).maybeSingle();
        out.syncedData = r.data ?? null;
      }
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'day2day-my-data.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMsg('Your data file was downloaded.');
  };

  const clearDevice = () => {
    try { const keys: string[] = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (/^d2d/.test(k)) keys.push(k); } keys.forEach((k) => localStorage.removeItem(k)); } catch {}
    setMsg('Data on this device was cleared.');
  };

  const del = async () => {
    if (!supabase) return;
    setBusy(true); setMsg('');
    const { data } = await supabase.auth.getSession();
    const r = await fetch('/api/account', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token ?? ''}` }, body: JSON.stringify({ confirm: word }) });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    setBusy(false);
    if (j.ok) { clearDevice(); await supabase.auth.signOut(); location.assign('/?deleted=1'); return; }
    setMsg(j.error === 'not_configured' ? 'Self service deletion is being switched on. For now, email hello@day2day.fun from your account address and we will delete everything within 7 days.' : j.error ?? 'Something went wrong. Nothing was deleted.');
  };

  return (
    <section className="glass profile__data" aria-labelledby="pd-h" style={{ marginTop: 18 }}>
      <h2 id="pd-h" style={{ fontSize: '1.2rem' }}>Your data</h2>
      <p className="tl__sub">Take a copy of what day2day holds about you, or remove it.</p>
      <div className="gate__go">
        <button className="btn" onClick={exportData}>Download my data</button>
        <button className="btn btn--ghost" onClick={clearDevice}>Clear data on this device</button>
      </div>
      {email && (
        <div style={{ marginTop: 18 }}>
          <h3 style={{ fontSize: '1rem' }}>Delete my account</h3>
          <p className="tl__sub">This permanently removes {email}, your synced habits, lists, money and mood notes. It cannot be undone. Download your data first if you want a copy.</p>
          <label htmlFor="del-w" className="tl__sub">Type DELETE to confirm</label>
          <input id="del-w" className="input" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" style={{ maxWidth: 220, marginBlock: 8 }} />
          <div><button className="btn btn--ghost" disabled={busy || word !== 'DELETE'} onClick={del}>{busy ? 'Deleting…' : 'Delete my account'}</button></div>
        </div>
      )}
      {msg && <p role="status" className="tl__sub" style={{ marginTop: 12 }}>{msg}</p>}
    </section>
  );
}
