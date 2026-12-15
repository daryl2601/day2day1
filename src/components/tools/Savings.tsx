import { useMemo } from 'react';
import ResultActions from './ResultActions';
import AskDayo from './AskDayo';
import { usePersist } from '../../lib/persist';

const CUR: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', CAD: 'CA$' };
const nf = (n: number, c: string) => `${CUR[c]}${Math.round(n).toLocaleString()}`;

export default function Savings() {
  const [s, setS] = usePersist('d2d-savings-v1', { cur: 'NGN', target: 5000000, saved: 500000, months: 12, rate: 0, afford: 0 });
  const num = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, [k]: Math.max(0, Number(e.target.value) || 0) });
  const r = useMemo(() => {
    const i = s.rate / 100 / 12, m = Math.max(1, s.months), grow = Math.pow(1 + i, m);
    const need = s.target - s.saved * grow;
    const monthly = need <= 0 ? 0 : i > 0 ? (need * i) / (grow - 1) : need / m;
    let nper: number | null = null;
    if (s.afford > 0) nper = i > 0 ? Math.log((s.target + s.afford / i) / (Math.max(0.0001, s.saved) + s.afford / i)) / Math.log(1 + i) : (s.target - s.saved) / s.afford;
    const d = new Date(); d.setMonth(d.getMonth() + m);
    return { monthly, weekly: (monthly * 12) / 52, daily: (monthly * 12) / 365, pct: Math.min(100, (s.saved / Math.max(1, s.target)) * 100), done: need <= 0, nper: nper && isFinite(nper) && nper > 0 ? Math.ceil(nper) : null, date: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) };
  }, [s]);
  const summary = r.done ? `My ${nf(s.target, s.cur)} goal is already covered by my savings!` : `Goal: ${nf(s.target, s.cur)} by ${r.date}. Save ${nf(r.weekly, s.cur)} a week (${nf(r.monthly, s.cur)} a month). Planned with day2day.fun`;
  return (
    <div className="tl">
      <div className="seg" role="radiogroup" aria-label="Currency">{Object.keys(CUR).map((c) => <button key={c} role="radio" aria-checked={s.cur === c} className={s.cur === c ? 'is-on' : ''} onClick={() => setS({ ...s, cur: c })}>{c}</button>)}</div>
      <div className="tl__grid">
        <label className="tl__field"><span>Target amount ({CUR[s.cur]})</span><input className="input" type="number" min={0} inputMode="decimal" value={s.target} onChange={num('target')} /></label>
        <label className="tl__field"><span>Already saved ({CUR[s.cur]})</span><input className="input" type="number" min={0} inputMode="decimal" value={s.saved} onChange={num('saved')} /></label>
        <label className="tl__field"><span>Months to reach it: <b>{s.months}</b></span><input type="range" min={1} max={60} value={s.months} onChange={num('months')} /></label>
        <label className="tl__field"><span>Yearly return % (optional)</span><input className="input" type="number" min={0} max={100} step={0.5} inputMode="decimal" value={s.rate} onChange={num('rate')} /></label>
      </div>
      <div className="meter" role="progressbar" aria-valuenow={Math.round(r.pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Saved so far"><i style={{ width: r.pct + '%' }} /></div>
      <div className="tl__out" aria-live="polite">
        {r.done ? <p className="tl__big">You already have enough. 🎉</p> : <div className="stats">
          <div><span>Per week</span><b>{nf(r.weekly, s.cur)}</b></div><div><span>Per month</span><b>{nf(r.monthly, s.cur)}</b></div><div><span>Per day</span><b>{nf(r.daily, s.cur)}</b></div></div>}
        <p className="tl__sub">Target date: {r.date}</p>
      </div>
      <label className="tl__field"><span>What can you actually save per month? ({CUR[s.cur]})</span><input className="input" type="number" min={0} inputMode="decimal" value={s.afford || ''} onChange={num('afford')} placeholder="Optional" /></label>
      {r.nper && <p className="tl__sub" role="status">At that pace you reach your goal in about <b>{r.nper} month{r.nper === 1 ? '' : 's'}</b>.</p>}
      <ResultActions text={summary} title="My savings plan" />
      <AskDayo task="savings" label="Get tips from Dayo" goal={summary} />
      <p className="hint">Planning estimate only, not financial advice. Rates and exchange rates change.</p>
    </div>
  );
}
