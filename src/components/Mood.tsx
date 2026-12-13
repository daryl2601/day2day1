import { useEffect, useMemo } from 'react';
import type { Intent } from '../lib/intent';
import { usePersist, today } from '../lib/persist';

const FACES = [
  { v: 1, name: 'Stormy', e: '', msg: 'Rough one. Tomorrow is a clean page. Maybe a glass of water and an early night?' },
  { v: 2, name: 'Cloudy', e: '', msg: 'A bit heavy. One small win still counts. What was yours today?' },
  { v: 3, name: 'Steady', e: '', msg: 'Steady. Plenty of good days are just quietly fine.' },
  { v: 4, name: 'Bright', e: '', msg: 'Good. Notice what helped, so you can do it again.' },
  { v: 5, name: 'Radiant', e: '', msg: 'Bright day! Bottle it. Write down what made it that way.' },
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

  // The last seven calendar days; days without a check-in stay empty.
  const DAYS = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return { k, l: d.toLocaleDateString(undefined, { weekday: 'narrow' }) }; }), [day]);
  const vals = DAYS.map((d, i) => (demo ? (i === 6 ? pick ?? 3 : WEEK[i] ?? 3) : log[d.k] ?? null));
  const W = 300, H = 110, PX = 14, PT = 12, PB = 22;
  const X = (i: number) => PX + (i * (W - PX * 2)) / 6;
  const Y = (v: number) => PT + (1 - (v - 1) / 4) * (H - PT - PB);
  const pts = vals.map((v, i) => (v == null ? null : ([X(i), Y(v)] as const)));
  const got = pts.filter(Boolean) as (readonly [number, number])[];
  // smooth curve through logged days
  const curve = (p: readonly [number, number][]) => p.length < 2 ? '' : p.reduce((d, [x, y], i, a) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = a[i - 1]; const cx = (px + x) / 2;
    return `${d} C${cx} ${py} ${cx} ${y} ${x} ${y}`;
  }, '');
  const line = curve(got);
  const area = got.length > 1 ? `${line} L${got[got.length - 1][0]} ${H - PB} L${got[0][0]} ${H - PB} Z` : '';
  const face = FACES.find((f) => f.v === pick);
  const col = (v: number) => FACE_COL[v - 1][0];

  return (
    <div className="glass widget spot mood-card" data-tilt>
      <div className="widget__head"><b>Evening check-in</b><span>how was today?</span></div>
      <div className="mood">
        <div className="mood__faces" role="group" aria-label="Mood">
          {FACES.map((f) => (
            <button key={f.v} className={`orb orb--${f.v}`} aria-pressed={pick === f.v} aria-label={`${f.name}, ${f.v} of 5`} onClick={() => set(f.v)}>
              <OrbFace v={f.v} />
              <em>{f.name}</em>
            </button>
          ))}
        </div>
        <p className="mood__msg" aria-live="polite">{face ? face.msg : 'Tap the orb that feels like today. No streak, no judgement, just a gentle note to future you.'}</p>
        <svg className="skyline" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Your mood over the last seven days">
          <defs>
            <linearGradient id="mk-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb066" stopOpacity=".5" /><stop offset="1" stopColor="#7a5cff" stopOpacity="0" /></linearGradient>
            <linearGradient id="mk-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8f9bff" /><stop offset=".55" stopColor="#ff8fb3" /><stop offset="1" stopColor="#ffd27a" /></linearGradient>
            <filter id="mk-g" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
          </defs>
          {[1, 3, 5].map((v) => <line key={v} x1={PX} x2={W - PX} y1={Y(v)} y2={Y(v)} className="skyline__grid" />)}
          {area && <path d={area} fill="url(#mk-a)" />}
          {line && <><path d={line} className="skyline__glow" filter="url(#mk-g)" /><path d={line} className="skyline__line" /></>}
          {vals.map((v, i) => v != null && <g key={i}><circle cx={X(i)} cy={Y(v)} r="7" fill={col(v)} opacity=".25" /><circle cx={X(i)} cy={Y(v)} r="3.6" fill={col(v)} stroke="#fff6e6" strokeWidth="1.2" /></g>)}
          {DAYS.map((d, i) => <text key={d.k} x={X(i)} y={H - 6} textAnchor="middle" className={`skyline__lbl${i === 6 ? ' is-today' : ''}`}>{d.l}</text>)}
        </svg>
      </div>
    </div>
  );
}

const FACE_COL: [string, string][] = [['#6f7dff', '#25246b'], ['#8d97ff', '#4a4f9e'], ['#c0a3ff', '#7a5cc2'], ['#ffb27a', '#ff6f6a'], ['#ffe39a', '#ff9a3c']];

/** A glass orb with a hand-drawn expression. Colour and mood shift from storm-indigo to sunrise-gold. */
function OrbFace({ v }: { v: number }) {
  const [c1, c2] = FACE_COL[v - 1];
  const id = `og${v}`;
  const eye = (x: number) => {
    if (v === 5) return <path d={`M${x - 4} 27 q4 -6 8 0`} className="orb__ink" />;
    if (v === 1) return <path d={`M${x - 4} ${x < 32 ? 29 : 25} L${x + 4} ${x < 32 ? 25 : 29}`} className="orb__ink" />;
    return <ellipse cx={x} cy="27" rx="2.6" ry={v === 2 ? 2.2 : 3.2} className="orb__eye" />;
  };
  const mouth = ['M23 44 q9 -8 18 0', 'M24 43 q8 -4 16 0', 'M25 42 h14', 'M23 39 q9 9 18 0', 'M21 37 q11 15 22 0 z'][v - 1];
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx=".35" cy=".28" r=".95"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".28" stopColor={c1} /><stop offset="1" stopColor={c2} /></radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#${id})`} />
      <ellipse cx="23" cy="15" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 23 15)" />
      {eye(23)}{eye(41)}
      <path d={mouth} className={v === 5 ? 'orb__grin' : 'orb__ink'} />
      {v === 1 && <><path d="M15 8 q4 -6 10 -2 q6 -4 9 2 q4 1 3 5 H13 q-2 -3 2 -5z" fill="#c9d0ff" opacity=".9" /><path d="M20 20 v5 M28 20 v6 M36 20 v4" className="orb__rain" /></>}
      {v === 2 && <path d="M12 12 q5 -5 10 -1 q5 -3 8 2 H11 q-1 -1 1 -1z" fill="#dfe3ff" opacity=".75" />}
      {v === 4 && <><circle cx="17" cy="38" r="4" fill="#ff8fb3" opacity=".45" /><circle cx="47" cy="38" r="4" fill="#ff8fb3" opacity=".45" /></>}
      {v === 5 && <><circle cx="16" cy="38" r="4.5" fill="#ff7a8a" opacity=".5" /><circle cx="48" cy="38" r="4.5" fill="#ff7a8a" opacity=".5" /><path d="M52 6 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#fff6c8" /></>}
    </svg>
  );
}
