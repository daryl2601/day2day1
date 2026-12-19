import { useMemo, useState } from 'react';
import ResultActions from './ResultActions';
import { usePersist } from '../../lib/persist';

const DEF = { people: 'Ada, Tunde, Zainab, Emeka', chores: 'Dishes\nSweeping and mopping\nBins and compound\nBathroom', weeks: 4, seed: 0 };
function shuffle<T>(a: T[], seed: number) { const r = [...a]; let x = seed || 1; for (let i = r.length - 1; i > 0; i--) { x = (x * 1664525 + 1013904223) >>> 0; const j = x % (i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }

export default function ChoreRota() {
  const [s, setS] = usePersist('d2d-rota-v1', DEF);
  const [start] = useState(() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; });
  const people = useMemo(() => shuffle(s.people.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 12), s.seed), [s.people, s.seed]);
  const chores = s.chores.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12);
  const weeks = Math.min(8, Math.max(1, s.weeks));
  const rows = Array.from({ length: weeks }, (_, w) => { const d = new Date(start); d.setDate(d.getDate() + w * 7); return { label: `Week of ${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`, a: chores.map((c, i) => ({ c, p: people.length ? people[(i + w) % people.length] : '—' })) }; });
  const load: Record<string, number> = {}; rows.forEach((r) => r.a.forEach((x) => { load[x.p] = (load[x.p] || 0) + 1; }));
  const text = `House chore rota\n${rows.map((r) => `\n${r.label}\n${r.a.map((x) => `• ${x.c}: ${x.p}`).join('\n')}`).join('\n')}`;
  return (
    <div className="tl">
      <div className="tl__grid">
        <label className="tl__field"><span>People (separate with commas)</span><textarea className="input" rows={2} maxLength={200} value={s.people} onChange={(e) => setS({ ...s, people: e.target.value })} /></label>
        <label className="tl__field"><span>Chores (one per line)</span><textarea className="input" rows={4} maxLength={300} value={s.chores} onChange={(e) => setS({ ...s, chores: e.target.value })} /></label>
      </div>
      <div className="tl__row" style={{ alignItems: 'end' }}>
        <label className="tl__field tl__field--s"><span>Weeks</span><input className="input" type="number" min={1} max={8} inputMode="numeric" value={s.weeks} onChange={(e) => setS({ ...s, weeks: Math.min(8, Math.max(1, Number(e.target.value) || 1)) })} /></label>
        <button type="button" className="btn btn--ghost" onClick={() => setS({ ...s, seed: Math.floor(Math.random() * 1e6) + 1 })}>🔀 Shuffle who starts</button>
      </div>
      {people.length > 0 && chores.length > 0 ? (<>
        <div className="ni-rota" role="region" aria-label="Chore rota" tabIndex={0}>
          <table><thead><tr><th scope="col">Week</th>{chores.map((c) => <th scope="col" key={c}>{c}</th>)}</tr></thead>
            <tbody>{rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th>{r.a.map((x) => <td key={x.c}>{x.p}</td>)}</tr>)}</tbody></table>
        </div>
        <p className="tl__sub">Everyone rotates through every chore. Over {weeks} week{weeks > 1 ? 's' : ''}: {Object.entries(load).map(([p, n]) => `${p} ${n}`).join(' · ')}.</p>
        <ResultActions text={text} title="House chore rota" />
      </>) : <p className="tl__empty">Add at least one person and one chore.</p>}
      <p className="hint">Fair means the chores move, so nobody is stuck with the bathroom forever. Pin the screenshot in your house group chat.</p>
    </div>
  );
}
