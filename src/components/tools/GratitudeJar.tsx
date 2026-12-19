import { useState } from 'react';
import { usePersist, today } from '../../lib/persist';

interface N { id: number; t: string; d: string }
const COLORS = ['#ffb066', '#ff7aa8', '#9d7bff', '#7ad9a7', '#6fd3ff', '#ffd166'];
export default function GratitudeJar() {
  const [s, setS] = usePersist('d2d-jar-v1', { notes: [] as N[], next: 1 });
  const [v, setV] = useState('');
  const [pull, setPull] = useState<N | null>(null);
  const [shake, setShake] = useState(false);
  const add = () => { const t = v.trim(); if (!t) return; setS({ notes: [...s.notes, { id: s.next, t: t.slice(0, 160), d: today() }], next: s.next + 1 }); setV(''); setPull(null); };
  const draw = () => {
    if (!s.notes.length) return; setShake(true); setTimeout(() => setShake(false), 600);
    const older = s.notes.length > 1 ? s.notes.filter((n) => n.d !== today()) : s.notes; const pool = older.length ? older : s.notes;
    setTimeout(() => setPull(pool[Math.floor(Math.random() * pool.length)]), 450);
  };
  const days = new Set(s.notes.map((n) => n.d)).size;
  const todays = s.notes.filter((n) => n.d === today()).length;
  const shown = s.notes.slice(-28);
  return (
    <div className="tl">
      <form className="tl__row" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label className="tl__field" style={{ flex: 1, minWidth: 220 }}><span>Today I am grateful for…</span><input className="input" maxLength={160} value={v} placeholder="hot water, a good call with my sister, light all day" onChange={(e) => setV(e.target.value)} /></label>
        <button className="btn" type="submit" style={{ alignSelf: 'end' }}>Drop it in the jar</button>
      </form>
      <div className="ni-jarwrap">
        <svg className={`ni-jar ${shake ? 'is-shake' : ''}`} viewBox="0 0 200 240" role="img" aria-label={`A glass jar holding ${s.notes.length} grateful notes`}>
          <defs><clipPath id="jarclip"><path d="M52 40h96v20c18 12 24 30 24 52v92c0 14-10 24-24 24H52c-14 0-24-10-24-24v-92c0-22 6-40 24-52z" /></clipPath></defs>
          <g clipPath="url(#jarclip)">{shown.map((n, i) => { const x = 40 + ((i * 53) % 120), y = 210 - Math.floor(i / 4) * 26 - (i % 3) * 5; return <rect key={n.id} x={x} y={y} width="30" height="20" rx="3" fill={COLORS[n.id % COLORS.length]} transform={`rotate(${((n.id * 37) % 50) - 25} ${x + 15} ${y + 10})`} opacity=".95" />; })}</g>
          <path d="M52 40h96v20c18 12 24 30 24 52v92c0 14-10 24-24 24H52c-14 0-24-10-24-24v-92c0-22 6-40 24-52z" fill="rgb(255 255 255 / .07)" stroke="rgb(255 255 255 / .55)" strokeWidth="3" />
          <rect x="46" y="22" width="108" height="20" rx="8" fill="rgb(255 194 122 / .85)" /><path d="M62 70c-8 18-8 60-4 100" stroke="rgb(255 255 255 / .35)" strokeWidth="5" strokeLinecap="round" fill="none" />
        </svg>
        <div className="ni-jarside">
          <div className="stats"><div><b>{s.notes.length}</b><span>notes in the jar</span></div><div><b>{days}</b><span>days of gratitude</span></div></div>
          <button type="button" className="btn" onClick={draw} disabled={!s.notes.length}>🫙 Shake and pull one out</button>
          {todays >= 3 && <p className="tl__note">Three today. That is a good day already.</p>}
        </div>
      </div>
      {pull && <div className="tl__out" aria-live="polite"><span className="tl__lbl">From {new Date(pull.d + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long' })}</span><p className="tl__big">“{pull.t}”</p><div className="tl__actions"><button type="button" className="btn btn--ghost" onClick={() => setPull(null)}>Put it back</button></div></div>}
      {s.notes.length > 0 && <details className="faq"><summary>See and edit all notes</summary><ul className="ni-list">{[...s.notes].reverse().slice(0, 60).map((n) => <li key={n.id}>{n.t} <small>· {n.d}</small> <button type="button" className="ni-x" aria-label="Delete this note" onClick={() => setS({ ...s, notes: s.notes.filter((x) => x.id !== n.id) })}>✕</button></li>)}</ul></details>}
      <p className="hint">On a heavy day, shake the jar. Past you left something kind for present you. Notes stay on this device (and sync if you sign in).</p>
    </div>
  );
}
