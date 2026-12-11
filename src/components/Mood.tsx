import { useEffect, useMemo } from 'react';
import type { Intent } from '../lib/intent';
import { usePersist, today } from '../lib/persist';

const FACES = [
  { v: 1, e: '😣', msg: 'Rough one. Tomorrow is a clean page. Maybe a glass of water and an early night?' },
  { v: 2, e: '😕', msg: 'A bit heavy. One small win still counts. What was yours today?' },
  { v: 3, e: '😐', msg: 'Steady. Plenty of good days are just quietly fine.' },
  { v: 4, e: '🙂', msg: 'Good. Notice what helped, so you can do it again.' },
  { v: 5, e: '🤩', msg: 'Bright day! Bottle it. Write down what made it that way.' },
];
const WEEK = [3, 4, 2, 4, 3, 5];

type Log = Record<string, number>; // YYYY-MM-DD -> 1..5

export default function Mood({ demo = false }: { demo?: boolean }) {
  const [log, setLog] = usePersist<Log>('d2d-mood-v2', {}, demo);
  const day = today();
  const pick = log[day] ?? null;
  const set = (v: number) => setLog((l) => ({ ...l, [day]: v }));

  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind === 'mood') set(i.value);
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);

  // The last seven days that have an entry (demo shows a sample week).
  const series = useMemo(() => {
    if (demo) return [...WEEK, pick ?? 3];
    const days = Object.keys(log).sort().slice(-7);
    return days.map((d) => log[d]);
  }, [log, pick, demo]);

  const w = 280, h = 70, pad = 8;
  const n = Math.max(series.length, 2);
  const pts = series.map((v, i) => [pad + (i * (w - pad * 2)) / (n - 1), h - pad - ((v - 1) / 4) * (h - pad * 2)] as const);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  const face = FACES.find((f) => f.v === pick);

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Evening check-in</b><span>how was today?</span></div>
      <div className="mood">
        <div className="mood__faces" role="group" aria-label="Mood">
          {FACES.map((f) => <button key={f.v} aria-pressed={pick === f.v} aria-label={`Mood ${f.v} of 5`} onClick={() => set(f.v)}>{f.e}</button>)}
        </div>
        <p className="mood__msg" aria-live="polite">{face ? face.msg : 'Tap a face. No streak, no judgement, just a gentle note to future you.'}</p>
        <svg className="sparkline" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label="Your recent mood">
          {pts.length > 1 && <path d={d} vectorEffect="non-scaling-stroke" />}
          {last && <circle cx={last[0]} cy={last[1]} r="4.5" />}
        </svg>
      </div>
    </div>
  );
}
