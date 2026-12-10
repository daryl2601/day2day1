import { useEffect, useState } from 'react';
import type { Intent } from '../lib/intent';

const CATS = [
  { id: 'food', label: 'Food', c: '#ffb066', amt: 4.5 },
  { id: 'move', label: 'Transport', c: '#6fd3ff', amt: 2.2 },
  { id: 'fun', label: 'Fun', c: '#ff8fb3', amt: 12 },
  { id: 'home', label: 'Home', c: '#7dffb2', amt: 8 },
] as const;

type Entry = { id: number; cat: (typeof CATS)[number]; amt: number };

export default function Money() {
  const [seed] = useState<Entry[]>([
    { id: 1, cat: CATS[0], amt: 6.4 },
    { id: 2, cat: CATS[1], amt: 3.1 },
    { id: 3, cat: CATS[3], amt: 14.8 },
  ]);
  const [entries, setEntries] = useState<Entry[]>(seed);
  const [n, setN] = useState(4);

  // Smart Add in the hero can log a spend here.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind !== 'spend') return;
      const cat = CATS.find((c) => c.id === i.cat) ?? CATS[3];
      setEntries((list) => [{ id: Date.now(), cat, amt: i.amount }, ...list].slice(0, 12));
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);
  const fmt = (v: number) => v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const add = (cat: (typeof CATS)[number]) => {
    const jitter = Math.round((cat.amt * (0.7 + Math.random() * 0.8)) * 10) / 10;
    setEntries((e) => [{ id: n, cat, amt: jitter }, ...e].slice(0, 12));
    setN(n + 1);
  };

  const total = entries.reduce((s, e) => s + e.amt, 0);
  const by = CATS.map((c) => ({ ...c, sum: entries.filter((e) => e.cat.id === c.id).reduce((s, e) => s + e.amt, 0) }));

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Spending</b><span>tap to log</span></div>
      <div className="money__total">
        <b>{fmt(total)}</b>
        <small>spent today</small>
      </div>
      <div className="money__bar" aria-hidden="true">
        {by.map((c) => (
          <i key={c.id} style={{ background: c.c, flexGrow: c.sum, flexBasis: 0 }} />
        ))}
      </div>
      <div className="chips">
        {CATS.map((c) => (
          <button key={c.id} className="chip" style={{ ['--c' as string]: c.c }} onClick={() => add(c)}>
            <i /> + {c.label}
          </button>
        ))}
      </div>
      <ul className="ledger" aria-live="polite">
        {entries.slice(0, 4).map((e) => (
          <li key={e.id} style={{ ['--c' as string]: e.cat.c }}>
            <span><i />{e.cat.label}</span>
            <b>−{fmt(e.amt)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
