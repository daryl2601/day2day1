import { useEffect } from 'react';
import type { Intent } from '../lib/intent';
import { usePersist, today, dayDiff } from '../lib/persist';
import { Glyph } from './Icon';

const HABITS = [
  { id: 'water', icon: '💧', name: 'Drink water', note: '8 glasses', c: '#6fd3ff', seed: 12 },
  { id: 'move', icon: '👟', name: 'Move 20 minutes', note: 'any kind counts', c: '#7dffb2', seed: 5 },
  { id: 'read', icon: '📖', name: 'Read a few pages', note: 'before bed', c: '#ffc27a', seed: 21 },
  { id: 'call', icon: '📞', name: 'Call someone you miss', note: 'weekly', c: '#ff8fb3', seed: 3 },
];

type State = { day: string; done: Record<string, boolean>; base: Record<string, number> };
const fresh = (demo: boolean): State => demo
  ? { day: today(), done: { water: true }, base: Object.fromEntries(HABITS.map((h) => [h.id, h.seed])) }
  : { day: today(), done: {}, base: {} };

/** A new day arrived: yesterday's finished habits extend their streak, anything missed resets to zero. */
const rollover = (s: State): State => {
  const gap = dayDiff(s.day, today());
  if (gap <= 0) return s;
  const base: Record<string, number> = {};
  HABITS.forEach((h) => { base[h.id] = gap === 1 && s.done[h.id] ? (s.base[h.id] ?? 0) + 1 : 0; });
  return { day: today(), done: {}, base };
};

export default function Habits({ demo = false }: { demo?: boolean }) {
  const [s, setS] = usePersist<State>('d2d-habits-v2', fresh(demo), demo);

  useEffect(() => { if (s.day !== today()) setS(rollover(s)); }, [s.day]);

  // Smart Add can tick a habit.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind === 'habit') setS((p) => ({ ...p, done: { ...p.done, [i.id]: true } }));
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);

  const toggle = (id: string) => setS((p) => ({ ...p, done: { ...p.done, [id]: !p.done[id] } }));
  const count = HABITS.filter((h) => s.done[h.id]).length;
  const pct = Math.round((count / HABITS.length) * 100);

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Today’s rituals</b><span>{demo ? 'try it ↓' : 'resets each morning'}</span></div>
      <div className="habits">
        {HABITS.map((h) => {
          const on = !!s.done[h.id];
          const streak = (s.base[h.id] ?? 0) + (on ? 1 : 0);
          return (
            <button key={h.id} className={`habit${on ? ' is-done' : ''}`} style={{ ['--c' as string]: h.c }} aria-pressed={on} onClick={() => toggle(h.id)}>
              <span className="habit__ringwrap">
                <svg className="ring" viewBox="0 0 52 52" aria-hidden="true" style={{ position: 'absolute' }}>
                  <circle className="bg" cx="26" cy="26" r="22" />
                  <circle className="fg" cx="26" cy="26" r="22" />
                </svg>
                <span aria-hidden="true"><Glyph e={h.icon} /></span>
              </span>
              <span><b>{h.name}</b><small>{h.note}</small></span>
              <span className="streak"><em>{streak}</em> day streak</span>
            </button>
          );
        })}
      </div>
      <div className="progress" role="status" aria-live="polite">
        <div className="progress__bar"><i style={{ width: `${pct}%` }} /></div>
        <span>{count}/{HABITS.length} {count === HABITS.length ? '· lovely day' : 'done'}</span>
      </div>
    </div>
  );
}
