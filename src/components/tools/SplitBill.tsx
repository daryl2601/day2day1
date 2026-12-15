import { useMemo, useState } from 'react';
import ResultActions from './ResultActions';
import { usePersist } from '../../lib/persist';

interface P { n: string; a: number }
export default function SplitBill() {
  const [s, setS] = usePersist('d2d-split-v1', { mode: 'equal', total: 12000, people: 4, tip: 10, shared: 0, cur: '₦', list: [{ n: 'Ada', a: 4000 }, { n: 'Tunde', a: 2500 }] as P[] });
  const [, force] = useState(0);
  const r = useMemo(() => {
    if (s.mode === 'equal') { const all = s.total * (1 + s.tip / 100); return { rows: Array.from({ length: Math.max(1, s.people) }, (_, i) => ({ n: `Person ${i + 1}`, v: all / Math.max(1, s.people) })), all }; }
    const own = s.list.reduce((a, p) => a + p.a, 0), n = Math.max(1, s.list.length), sub = own + s.shared;
    const rows = s.list.map((p) => { const base = p.a + s.shared / n; return { n: p.n || 'Guest', v: base * (1 + s.tip / 100) }; });
    return { rows, all: sub * (1 + s.tip / 100) };
  }, [s]);
  const f = (n: number) => `${s.cur}${(Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const text = `Bill split (${s.tip}% tip incl.):\n${r.rows.map((x) => `${x.n}: ${f(x.v)}`).join('\n')}\nTotal: ${f(r.all)}`;
  const setP = (i: number, k: keyof P, v: string | number) => setS({ ...s, list: s.list.map((p, j) => (j === i ? { ...p, [k]: v } : p)) });
  return (
    <div className="tl">
      <div className="seg" role="radiogroup" aria-label="Split mode">{[['equal', 'Equal split'], ['person', 'By person']].map(([k, l]) => <button key={k} role="radio" aria-checked={s.mode === k} className={s.mode === k ? 'is-on' : ''} onClick={() => setS({ ...s, mode: k })}>{l}</button>)}</div>
      <div className="tl__grid">
        <label className="tl__field"><span>Currency symbol</span><input className="input" maxLength={4} value={s.cur} onChange={(e) => setS({ ...s, cur: e.target.value })} /></label>
        <label className="tl__field"><span>Tip / service %</span><input className="input" type="number" min={0} max={100} inputMode="decimal" value={s.tip} onChange={(e) => setS({ ...s, tip: Math.max(0, Number(e.target.value) || 0) })} /></label>
        {s.mode === 'equal' ? (<>
          <label className="tl__field"><span>Bill total</span><input className="input" type="number" min={0} inputMode="decimal" value={s.total} onChange={(e) => setS({ ...s, total: Math.max(0, Number(e.target.value) || 0) })} /></label>
          <label className="tl__field"><span>People</span><input className="input" type="number" min={1} max={50} inputMode="numeric" value={s.people} onChange={(e) => setS({ ...s, people: Math.min(50, Math.max(1, Number(e.target.value) || 1)) })} /></label></>)
          : <label className="tl__field"><span>Shared items (split equally)</span><input className="input" type="number" min={0} inputMode="decimal" value={s.shared} onChange={(e) => setS({ ...s, shared: Math.max(0, Number(e.target.value) || 0) })} /></label>}
      </div>
      {s.mode === 'person' && <fieldset className="tl__fs"><legend>People and what they had</legend>
        {s.list.map((p, i) => <div className="inv__item inv__item--p" key={i}>
          <label className="tl__field"><span>Name</span><input className="input" value={p.n} onChange={(e) => setP(i, 'n', e.target.value)} /></label>
          <label className="tl__field tl__field--s"><span>Amount</span><input className="input" type="number" min={0} inputMode="decimal" value={p.a} onChange={(e) => setP(i, 'a', Math.max(0, Number(e.target.value) || 0))} /></label>
          <button type="button" className="inv__rm" aria-label={`Remove ${p.n || 'person'}`} disabled={s.list.length === 1} onClick={() => setS({ ...s, list: s.list.filter((_, j) => j !== i) })}>✕</button></div>)}
        <button type="button" className="btn btn--ghost" onClick={() => { setS({ ...s, list: [...s.list, { n: `Guest ${s.list.length + 1}`, a: 0 }] }); force((x) => x + 1); }}>+ Add person</button></fieldset>}
      <div className="tl__out" aria-live="polite"><span className="tl__lbl">Each person pays</span>
        <ul className="owe">{r.rows.map((x, i) => <li key={i}><span>{x.n}</span><b>{f(x.v)}</b></li>)}</ul><p className="tl__sub">Grand total {f(r.all)}</p></div>
      <ResultActions text={text} title="Our bill split" />
    </div>
  );
}
