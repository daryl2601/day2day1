import { useState } from 'react';
import ResultActions from './ResultActions';
import { usePersist } from '../../lib/persist';

interface It { id: number; n: string; q: number; p: number; got: boolean }
const QUICK = ['Rice', 'Beans', 'Garri', 'Palm oil', 'Vegetable oil', 'Tomatoes', 'Pepper', 'Onions', 'Eggs', 'Yam', 'Plantain', 'Bread', 'Noodles', 'Milk', 'Sugar', 'Tea', 'Fish', 'Chicken', 'Soap', 'Toilet roll'];

export default function MarketList() {
  const [s, setS] = usePersist('d2d-market-v1', { budget: 30000, people: 3, days: 7, cur: '₦', items: [] as It[], next: 1 });
  const [name, setName] = useState('');
  const total = s.items.reduce((a, i) => a + i.q * i.p, 0);
  const left = s.budget - total, pct = s.budget > 0 ? Math.min(100, Math.round((total / s.budget) * 100)) : 0;
  const per = s.people > 0 && s.days > 0 ? total / s.people / s.days : 0;
  const money = (n: number) => `${s.cur}${Math.round(n).toLocaleString()}`;
  const add = (n: string) => { const t = n.trim(); if (!t) return; setS({ ...s, items: [...s.items, { id: s.next, n: t, q: 1, p: 0, got: false }], next: s.next + 1 }); setName(''); };
  const upd = (id: number, k: keyof It, v: number | string | boolean) => setS({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, [k]: v } : i)) });
  const text = `Market list (${s.people} people, ${s.days} days)\n${s.items.map((i) => `${i.got ? '✅' : '⬜'} ${i.n} x${i.q}${i.p ? ` ${money(i.q * i.p)}` : ''}`).join('\n')}\nTotal ${money(total)} of ${money(s.budget)}`;
  return (
    <div className="tl">
      <div className="tl__grid">
        <label className="tl__field"><span>Budget ({s.cur})</span><input className="input" type="number" min={0} inputMode="numeric" value={s.budget} onChange={(e) => setS({ ...s, budget: Math.max(0, Number(e.target.value) || 0) })} /></label>
        <label className="tl__field"><span>People eating</span><input className="input" type="number" min={1} max={30} inputMode="numeric" value={s.people} onChange={(e) => setS({ ...s, people: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })} /></label>
        <label className="tl__field"><span>Days this covers</span><input className="input" type="number" min={1} max={60} inputMode="numeric" value={s.days} onChange={(e) => setS({ ...s, days: Math.min(60, Math.max(1, Number(e.target.value) || 1)) })} /></label>
      </div>
      <div className="tl__out" aria-live="polite">
        <span className="tl__lbl">{left >= 0 ? 'Left to spend' : 'Over budget by'}</span>
        <p className={`tl__big ${left < 0 ? 'ni-over' : ''}`}>{money(Math.abs(left))}</p>
        <div className="ni-bar" role="img" aria-label={`${pct}% of budget used`}><i style={{ width: `${pct}%` }} className={left < 0 ? 'is-over' : ''} /></div>
        <p className="tl__sub">Spent {money(total)} so far · about {money(per)} per person per day</p>
      </div>
      <form className="tl__row" onSubmit={(e) => { e.preventDefault(); add(name); }}>
        <label className="tl__field" style={{ flex: 1, minWidth: 180 }}><span>Add an item</span><input className="input" maxLength={40} value={name} placeholder="e.g. Ugwu leaves" onChange={(e) => setName(e.target.value)} /></label>
        <button className="btn" type="submit" style={{ alignSelf: 'end' }}>Add</button>
      </form>
      <div className="chips" aria-label="Quick add">{QUICK.filter((q) => !s.items.some((i) => i.n === q)).map((q) => <button key={q} type="button" className="chip" onClick={() => add(q)}>+ {q}</button>)}</div>
      {s.items.length > 0 && <ul className="ni-items">
        {s.items.map((i) => (
          <li key={i.id} className={i.got ? 'is-got' : ''}>
            <label className="ni-check"><input type="checkbox" checked={i.got} onChange={(e) => upd(i.id, 'got', e.target.checked)} /><span className="sr">Bought {i.n}</span><b>{i.n}</b></label>
            <label className="tl__field tl__field--s"><span className="sr">Quantity</span><input className="input" type="number" min={1} inputMode="numeric" aria-label={`${i.n} quantity`} value={i.q} onChange={(e) => upd(i.id, 'q', Math.max(1, Number(e.target.value) || 1))} /></label>
            <label className="tl__field tl__field--s"><span className="sr">Price each</span><input className="input" type="number" min={0} inputMode="numeric" aria-label={`${i.n} price each`} placeholder="Price" value={i.p || ''} onChange={(e) => upd(i.id, 'p', Math.max(0, Number(e.target.value) || 0))} /></label>
            <button type="button" className="inv__rm" aria-label={`Remove ${i.n}`} onClick={() => setS({ ...s, items: s.items.filter((x) => x.id !== i.id) })}>✕</button>
          </li>
        ))}
      </ul>}
      {s.items.length > 0 && <div className="tl__actions"><button type="button" className="btn btn--ghost" onClick={() => setS({ ...s, items: s.items.filter((i) => !i.got) })}>Clear bought items</button><button type="button" className="btn btn--ghost" onClick={() => setS({ ...s, items: [], next: 1 })}>Start a new list</button></div>}
      {s.items.length > 0 && <ResultActions text={text} title="Our market list" />}
      <p className="hint">Prices are entered by you, so they are always current for your market. Saved on this device.</p>
    </div>
  );
}
