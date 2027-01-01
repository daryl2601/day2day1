import Icon from './Icon';
import { useEffect, useState } from 'react';
import { usePersist } from '../lib/persist';

type R = { id: number; label: string; at: string; on: boolean };
const PRESETS: [string, string][] = [['Morning intention', '07:30'], ['Midday water + stretch', '13:00'], ['Evening check-in', '20:30']];

/** Gentle nudges at times you choose. Fire while day2day is open or installed; no server, nothing leaves your device. */
export default function Reminders() {
  const [list, setList] = usePersist<R[]>('d2d-remind-v1', []);
  const [label, setLabel] = useState('');
  const [at, setAt] = useState('09:00');
  const [banner, setBanner] = useState('');
  const [perm, setPerm] = useState<string>('unsupported');
  useEffect(() => { if (typeof Notification !== 'undefined') setPerm(Notification.permission); }, []);

  useEffect(() => {
    const fire = (r: R) => {
      try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('day2day', { body: r.label, icon: '/icon-192.png', tag: 'd2d-' + r.id });
        setBanner(r.label);
      } catch {}
    };
    const t = setInterval(() => {
      const d = new Date(); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      const key = `d2d-rfired-${new Date().toDateString()}`;
      let fired: number[] = []; try { fired = JSON.parse(sessionStorage.getItem(key) || '[]'); } catch {}
      list.forEach((r) => { if (r.on && r.at === hm && !fired.includes(r.id)) { fired.push(r.id); fire(r); } });
      try { sessionStorage.setItem(key, JSON.stringify(fired)); } catch {}
    }, 20000);
    return () => clearInterval(t);
  }, [list]);

  const ask = async () => { if (typeof Notification !== 'undefined') setPerm(await Notification.requestPermission()); };
  const add = (l: string, a: string) => { if (!l.trim()) return; setList((p) => [...p, { id: Date.now(), label: l.trim().slice(0, 60), at: a, on: true }].slice(0, 12)); setLabel(''); };

  return (
    <section className="widget glass" aria-labelledby="rem-h">
      <div className="widget__head"><b id="rem-h">Reminders</b><span>{list.filter((r) => r.on).length} on</span></div>
      {banner && <p className="notice notice--ok" role="alert"><Icon name="clock" size={16} /> {banner} <button onClick={() => setBanner('')} aria-label="Dismiss"><Icon name="x" size={14} /></button></p>}
      {perm === 'default' && <button className="btn btn--ghost" onClick={ask}>Allow notifications</button>}
      {perm === 'denied' && <p className="hint">Notifications are blocked in your browser. Reminders will show here while the page is open.</p>}
      <ul className="remlist">
        {list.map((r) => (
          <li key={r.id}>
            <label><input type="checkbox" checked={r.on} onChange={() => setList((p) => p.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))} /> <b>{r.at}</b> {r.label}</label>
            <button aria-label={`Delete ${r.label}`} onClick={() => setList((p) => p.filter((x) => x.id !== r.id))}><Icon name="x" size={14} /></button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <div className="chips">{PRESETS.map(([l, a]) => <button key={l} className="chip" onClick={() => add(l, a)}>+ {l} · {a}</button>)}</div>}
      <form className="remform" onSubmit={(e) => { e.preventDefault(); add(label, at); }}>
        <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Pray, call mum, stretch" maxLength={60} aria-label="Reminder" />
        <input className="input" type="time" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Time" />
        <button className="btn">Add</button>
      </form>
      <p className="hint">Reminders fire while day2day is open or added to your home screen. They stay on this device.</p>
    </section>
  );
}
