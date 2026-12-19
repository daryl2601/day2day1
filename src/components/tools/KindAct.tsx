import { useEffect, useMemo, useState } from 'react';
import ResultActions from './ResultActions';
import { ACTS, WIN_SEED } from '../../lib/kind';
import { usePersist, today } from '../../lib/persist';

const addDays = (d: string, n: number) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
export default function KindAct() {
  const [s, setS] = usePersist('d2d-kind-v1', { done: {} as Record<string, string>, skip: {} as Record<string, number> });
  const [t, setT] = useState('');
  useEffect(() => setT(today()), []);
  const skips = s.skip[t] || 0;
  const idx = t ? (WIN_SEED(t) + skips * 7) % ACTS.length : 0;
  const act = t ? ACTS[idx] : '';
  const isDone = !!s.done[t];
  const streak = useMemo(() => { let d = t; if (!t) return 0; if (!s.done[d]) d = addDays(d, -1); let n = 0; while (s.done[d]) { n++; d = addDays(d, -1); } return n; }, [s.done, t]);
  const total = Object.keys(s.done).length;
  return (
    <div className="tl">
      <div className="ni-kind" aria-live="polite">
        <span className="tl__lbl">Today’s small act of kindness</span>
        <p className="ni-kind__t">{act || '…'}</p>
        <div className="tl__actions">
          {!isDone ? <button type="button" className="btn" onClick={() => setS({ ...s, done: { ...s.done, [t]: act } })}>I did it 💛</button> : <button type="button" className="btn btn--ghost" onClick={() => { const d = { ...s.done }; delete d[t]; setS({ ...s, done: d }); }}>Undo</button>}
          {!isDone && skips < 3 && <button type="button" className="btn btn--ghost" onClick={() => setS({ ...s, skip: { ...s.skip, [t]: skips + 1 } })}>Another idea</button>}
        </div>
        {isDone && <p className="ni-kind__ok">Beautiful. Someone’s day just got a little better, maybe yours too.</p>}
      </div>
      <div className="stats"><div><b>{streak}</b><span>day streak</span></div><div><b>{total}</b><span>kind acts so far</span></div></div>
      {isDone && <ResultActions text={`Today’s kind act: ${act}\n\nI did it. Try one too on day2day.fun 💛`} title="Today’s kind act" />}
      {total > 0 && <details className="faq"><summary>My kindness log</summary><ul className="ni-list">{Object.entries(s.done).sort().reverse().slice(0, 20).map(([d, a]) => <li key={d}><b>{d}</b> · {a}</li>)}</ul></details>}
      <p className="hint">One act a day. Small counts. Kindness does not need to be seen to matter.</p>
    </div>
  );
}
