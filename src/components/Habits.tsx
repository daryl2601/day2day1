import { useEffect, useState } from 'react';
import type { Intent } from '../lib/intent';

const HABITS = [
  { id: 'water', icon: '💧', name: 'Drink water', note: '8 glasses', c: '#6fd3ff', streak: 12 },
  { id: 'move', icon: '👟', name: 'Move 20 minutes', note: 'any kind counts', c: '#7dffb2', streak: 5 },
  { id: 'read', icon: '📖', name: 'Read a few pages', note: 'before bed', c: '#ffc27a', streak: 21 },
  { id: 'call', icon: '📞', name: 'Call someone you miss', note: 'weekly', c: '#ff8fb3', streak: 3 },
];

const KEY = 'd2d-habits-v1';

export default function Habits() {
  const [done, setDone] = useState<Record<string, boolean>>({ water: true });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setDone(JSON.parse(raw));
    } catch { /* storage can be blocked; the demo still works */ }
  }, []);

  // Smart Add in the hero can tick a habit.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind !== 'habit') return;
      setDone((d) => {
        const next = { ...d, [i.id]: true };
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
        return next;
      });
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);

  const toggle = (id: string) =>
    setDone((d) => {
      const next = { ...d, [id]: !d[id] };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });

  const count = HABITS.filter((h) => done[h.id]).length;
  const pct = Math.round((count / HABITS.length) * 100);

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Today’s rituals</b><span>try it ↓</span></div>
      <div className="habits">
        {HABITS.map((h) => {
          const on = !!done[h.id];
          return (
            <button
              key={h.id}
              className={`habit${on ? ' is-done' : ''}`}
              style={{ ['--c' as string]: h.c }}
              aria-pressed={on}
              onClick={() => toggle(h.id)}
            >
              <span className="habit__ringwrap">
                <svg className="ring" viewBox="0 0 52 52" aria-hidden="true" style={{ position: 'absolute' }}>
                  <circle className="bg" cx="26" cy="26" r="22" />
                  <circle className="fg" cx="26" cy="26" r="22" />
                </svg>
                <span aria-hidden="true">{h.icon}</span>
              </span>
              <span><b>{h.name}</b><small>{h.note}</small></span>
              <span className="streak"><em>{h.streak + (on ? 1 : 0)}</em> day streak</span>
            </button>
          );
        })}
      </div>
      <div className="progress" role="status" aria-live="polite">
        <div className="progress__bar"><i style={{ width: `${pct}%` }} /></div>
        <span>{count}/{HABITS.length} {count === HABITS.length ? '· lovely day ✨' : 'done'}</span>
      </div>
    </div>
  );
}
