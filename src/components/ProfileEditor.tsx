import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isConfigured } from '../lib/supabase';
import { ACCENTS, AVATARS, INTERESTS, DEFAULTS, readPrefs, writePrefs, applyPrefs, type Prefs } from '../lib/prefs';

/** Make day2day yours: name, avatar colour, accent colour, city and interests. Saved to the account and cached on the device. */
export default function ProfileEditor() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [p, setP] = useState<Prefs>(DEFAULTS);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState<'auto' | 'light' | 'dark'>('auto');

  useEffect(() => {
    const local0 = readPrefs(); setP(local0);
    try { const t = localStorage.getItem('d2d-theme'); if (t === 'light' || t === 'dark') setTheme(t); } catch {}
    if (!supabase) { setReady(true); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session); setReady(true);
      const m = (data.session?.user.user_metadata ?? {}) as Partial<Prefs>;
      const local = readPrefs();
      setP({ ...DEFAULTS, ...local, ...Object.fromEntries(Object.entries(m).filter(([k]) => k in DEFAULTS)), name: m.name || local.name || data.session?.user.email?.split('@')[0] || '' });
    });
  }, []);
  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => { const n = { ...p, [k]: v }; setP(n); setNote(''); if (k === 'accent') applyPrefs(n); };
  const toggle = (i: string) => set('interests', p.interests.includes(i) ? p.interests.filter((x) => x !== i) : [...p.interests, i].slice(0, 8));
  const save = async () => {
    setBusy(true); setNote(''); writePrefs(p);
    if (!session || !supabase) { setBusy(false); setNote('Saved on this device. Create a free account to keep your look on every device.'); return; }
    const { error } = await supabase!.auth.updateUser({ data: { name: p.name.trim(), tagline: p.tagline.trim(), city: p.city.trim(), avatar: p.avatar, accent: p.accent, interests: p.interests } });
    setBusy(false); setNote(error ? 'Saved on this device, but we could not reach your account. Try again.' : 'Saved. Your look follows you to every device.');
  };

  if (!ready) return <p className="auth__sub" role="status">Loading your profile…</p>;
  const pickTheme = (t: 'auto' | 'light' | 'dark') => {
    setTheme(t);
    try { t === 'auto' ? localStorage.removeItem('d2d-theme') : localStorage.setItem('d2d-theme', t); } catch {}
    const eff = t === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t;
    document.documentElement.dataset.theme = eff;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', eff === 'light' ? '#f4f2fa' : '#07050f');
  };
  const initial = (p.name || 'You').slice(0, 1).toUpperCase();
  return (
    <form className="glass profile" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <div className="profile__head">
        <span className="profile__av" style={{ background: p.avatar }} aria-hidden="true">{initial}</span>
        <div><h2>{p.name || 'Your name'}</h2><p>{p.tagline || 'Add a line about you'}{p.city ? ` · ${p.city}` : ''}</p></div>
      </div>
      <div className="profile__grid">
        <label className="tl__field"><span>Display name</span><input className="input" maxLength={40} value={p.name} onChange={(e) => set('name', e.target.value)} /></label>
        <label className="tl__field"><span>City</span><input className="input" maxLength={40} value={p.city} onChange={(e) => set('city', e.target.value)} placeholder="e.g. Lagos" /></label>
        <label className="tl__field profile__wide"><span>One line about you</span><input className="input" maxLength={90} value={p.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Student, trader, designer, parent…" /></label>
      </div>
      <fieldset className="profile__set"><legend>Avatar colour</legend>
        <div className="swatches">{AVATARS.map((c) => <button type="button" key={c} className="swatch" style={{ background: c }} aria-label={`Avatar colour ${c}`} aria-pressed={p.avatar === c} onClick={() => set('avatar', c)} />)}</div></fieldset>
      <fieldset className="profile__set"><legend>Site accent colour</legend>
        <div className="swatches">{ACCENTS.map((a) => <button type="button" key={a.id} className="swatch" style={{ background: a.hex }} aria-label={a.label} aria-pressed={p.accent === a.id} onClick={() => set('accent', a.id)} />)}</div></fieldset>
      <fieldset className="profile__set"><legend>Look</legend>
        <div className="seg" role="group" aria-label="Colour mode">{(['auto', 'light', 'dark'] as const).map((t) => <button type="button" key={t} className={theme === t ? 'is-on' : ''} aria-pressed={theme === t} onClick={() => pickTheme(t)}>{t === 'auto' ? 'Match my device' : t === 'light' ? 'Light' : 'Dark'}</button>)}</div></fieldset>
      <fieldset className="profile__set"><legend>What are you here for? (up to 8)</legend>
        <div className="chips">{INTERESTS.map((i) => <button type="button" key={i} className={`chip${p.interests.includes(i) ? ' is-on' : ''}`} aria-pressed={p.interests.includes(i)} onClick={() => toggle(i)}>{i}</button>)}</div></fieldset>
      <div className="profile__go"><button className="btn" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button><a className="btn btn--ghost" href="/tools/">Browse tools</a></div>
      {note && <p className="tl__sub" role="status">{note}</p>}
      <p className="tl__sub">{session ? `Signed in as ${session.user.email}` : <>You are not logged in, so changes stay on this device. <a href="/#join">Create a free account</a> to keep them everywhere.</>}</p>
    </form>
  );
}
