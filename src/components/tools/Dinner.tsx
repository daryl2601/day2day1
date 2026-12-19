import { useMemo, useState } from 'react';
import { ING, PANTRY, ingLabel, matchDishes, DISHES } from '../../lib/dishes';
import { usePersist } from '../../lib/persist';
import AskDayo from './AskDayo';

const TIERS = [['1', 'Light (₦)'], ['2', 'Normal (₦₦)'], ['3', 'Special (₦₦₦)']];
export default function Dinner() {
  const [s, setS] = usePersist('d2d-dinner-v1', { have: ['rice', 'tomato'] as string[], tier: 2 });
  const [open, setOpen] = useState<string>('');
  const [pick, setPick] = useState('');
  const res = useMemo(() => matchDishes(s.have, s.tier), [s]);
  const toggle = (k: string) => setS({ ...s, have: s.have.includes(k) ? s.have.filter((x) => x !== k) : [...s.have, k] });
  const surprise = () => { const pool = res.filter((r) => r.miss.length <= 1); const r = (pool.length ? pool : res)[Math.floor(Math.random() * (pool.length || res.length || 1))]; if (r) { setPick(r.d.name); setOpen(r.d.name); } };
  return (
    <div className="tl">
      <fieldset className="tl__fs"><legend>What do you have at home?</legend>
        <div className="chips">{ING.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={s.have.includes(k)} onClick={() => toggle(k)}>{s.have.includes(k) ? '✓ ' : ''}{l}</button>)}</div>
        <p className="hint">Assumed in every kitchen: {PANTRY}.</p>
      </fieldset>
      <div className="tl__row" style={{ alignItems: 'center' }}>
        <div className="seg" role="radiogroup" aria-label="Budget">{TIERS.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={s.tier === Number(k)} aria-pressed={s.tier === Number(k)} onClick={() => setS({ ...s, tier: Number(k) })}>{l}</button>)}</div>
        <button type="button" className="btn" onClick={surprise} disabled={!res.length}>🎲 Surprise me</button>
      </div>
      {pick && <div className="tl__out" aria-live="polite"><span className="tl__lbl">Tonight, try</span><p className="tl__big">{pick}</p></div>}
      {res.length === 0 ? <p className="tl__empty">Pick a few things you have, and I will find dishes that use them.</p> : (
        <ul className="ni-dishes">
          {res.slice(0, 8).map(({ d, got, miss }) => (
            <li key={d.name} className={open === d.name ? 'is-open' : ''}>
              <button type="button" className="ni-dish" aria-expanded={open === d.name} onClick={() => setOpen(open === d.name ? '' : d.name)}>
                <b>{d.name}</b><span>{'₦'.repeat(d.tier)} · {d.mins} min</span>
                <em className={miss.length ? '' : 'is-full'}>{miss.length ? `You have ${got} of ${d.need.length}. Missing: ${miss.map(ingLabel).join(', ')}` : 'You have everything'}</em>
              </button>
              {open === d.name && <ol className="ni-steps">{d.steps.map((x) => <li key={x}>{x}</li>)}</ol>}
            </li>
          ))}
        </ul>
      )}
      <AskDayo task="dinner" label="Ask Dayo for a creative idea" goal={`I have: ${s.have.map(ingLabel).join(', ') || 'not much'}. Budget level ${s.tier} of 3.`} />
      <p className="hint">{DISHES.length} dishes built in. Cost levels are rough guides because prices change from market to market.</p>
    </div>
  );
}
