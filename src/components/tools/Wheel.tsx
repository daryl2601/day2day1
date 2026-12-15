import { useEffect, useMemo, useRef, useState } from 'react';
import AskDayo from './AskDayo';
import ResultActions from './ResultActions';
import { usePersist } from '../../lib/persist';

const PRESETS: Record<string, string> = {
  'What should I eat?': 'Jollof rice\nSuya\nPounded yam\nPizza\nShawarma\nPepper soup\nSpaghetti\nFried rice',
  'Who goes first?': 'Me\nYou\nThem\nNobody (toss again)',
  'Workout today': 'Run\nPushups\nSkipping\nYoga\nWalk\nRest day',
};
const COLORS = ['#ffb066', '#ff6f8f', '#9d7bff', '#4f8bff', '#2fd0c0', '#ffd27a', '#ff8fb3', '#7a5cff'];
const rnd = (n: number) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

export default function Wheel() {
  const [mode, setMode] = useState<'wheel' | 'pick'>('wheel');
  const [txt, setTxt] = usePersist('d2d-wheel-v1', PRESETS['What should I eat?']);
  const [names, setNames] = usePersist('d2d-picker-v1', '');
  const [count, setCount] = useState(1);
  const [win, setWin] = useState('');
  const [winners, setWinners] = useState<string[]>([]);
  const [spin, setSpin] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null); const angle = useRef(0);
  const opts = useMemo(() => txt.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 24), [txt]);
  const pool = useMemo(() => [...new Set(names.split('\n').map((x) => x.trim()).filter(Boolean))], [names]);

  const draw = () => {
    const c = cv.current; if (!c) return; const x = c.getContext('2d')!; const S = c.width, R = S / 2 - 8, n = Math.max(opts.length, 1);
    x.clearRect(0, 0, S, S); x.save(); x.translate(S / 2, S / 2); x.rotate(angle.current);
    for (let i = 0; i < n; i++) {
      const a0 = (i * 2 * Math.PI) / n, a1 = ((i + 1) * 2 * Math.PI) / n; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a1); x.closePath(); x.fillStyle = COLORS[i % COLORS.length]; x.fill(); x.strokeStyle = 'rgba(14,10,38,.7)'; x.lineWidth = 3; x.stroke();
      x.save(); x.rotate((a0 + a1) / 2); x.fillStyle = '#1a0f2e'; x.font = `600 ${n > 12 ? 20 : 26}px system-ui`; x.textAlign = 'right'; x.fillText((opts[i] ?? '').slice(0, 16), R - 20, 9); x.restore();
    }
    x.restore(); x.beginPath(); x.arc(S / 2, S / 2, 34, 0, 7); x.fillStyle = '#0e0a26'; x.fill(); x.strokeStyle = '#ffe6b0'; x.lineWidth = 4; x.stroke();
  };
  useEffect(draw, [opts]); // eslint-disable-line

  const go = () => {
    if (spin || opts.length < 2) return; setWin(''); setSpin(true);
    const n = opts.length, idx = rnd(n), seg = (2 * Math.PI) / n;
    // pointer is at the top (-90deg): rotate so segment idx centre lands there
    const target = -Math.PI / 2 - (idx + 0.5) * seg; const start = angle.current; const turns = 5 + rnd(3);
    let end = target - turns * 2 * Math.PI; while (end > start) end -= 2 * Math.PI;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; const dur = reduced ? 1 : 4200; const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); angle.current = start + (end - start) * e; draw(); if (k < 1) requestAnimationFrame(step); else { setSpin(false); setWin(opts[idx]); } };
    requestAnimationFrame(step);
  };
  const drawWinners = () => { const p = [...pool]; for (let i = p.length - 1; i > 0; i--) { const j = rnd(i + 1); [p[i], p[j]] = [p[j], p[i]]; } setWinners(p.slice(0, Math.min(count, p.length))); };

  return (
    <div className="tl">
      <div className="seg" role="tablist" aria-label="Mode">{[['wheel', 'Spin the wheel'], ['pick', 'Winner picker']].map(([k, l]) => <button key={k} role="tab" aria-selected={mode === k} className={mode === k ? 'is-on' : ''} onClick={() => setMode(k as 'wheel' | 'pick')}>{l}</button>)}</div>
      {mode === 'wheel' ? (<div className="wheel">
        <div className="wheel__stage"><canvas ref={cv} width={560} height={560} role="img" aria-label={`Wheel with ${opts.length} options`} /><span className="wheel__ptr" aria-hidden="true" /></div>
        <div className="wheel__side">
          <div className="chips" role="group" aria-label="Ready-made lists">{Object.keys(PRESETS).map((k) => <button key={k} className="chip" onClick={() => { setTxt(PRESETS[k]); setWin(''); }}>{k}</button>)}</div>
          <label className="tl__field"><span>Options (one per line, up to 24)</span><textarea className="input" rows={7} value={txt} onChange={(e) => { setTxt(e.target.value); setWin(''); }} /></label>
          <AskDayo task="wheel" label="Suggest options" topic={txt.split('\n')[0] || 'what should I do today'} onPick={(t) => { setTxt((x) => (x.trim() ? x.trim() + '\n' : '') + t); setWin(''); }} pickLabel="Add" />
          <button className="btn" onClick={go} disabled={spin || opts.length < 2}>{spin ? 'Spinning…' : 'Spin'}</button>
          <div className="tl__out" aria-live="polite">{win ? <><span className="tl__lbl">The wheel says</span><p className="tl__big">{win}</p><ResultActions text={`The wheel picked: ${win} 🎡 (day2day.fun)`} title="Spin the wheel" /></> : <p className="tl__empty">{opts.length < 2 ? 'Add at least two options.' : 'Press Spin to decide.'}</p>}</div>
        </div></div>
      ) : (<div className="tl">
        <label className="tl__field"><span>Names or usernames, one per line ({pool.length} unique)</span><textarea className="input" rows={8} value={names} onChange={(e) => { setNames(e.target.value); setWinners([]); }} placeholder={'@ada\n@tunde\n@chidi'} /></label>
        <label className="tl__field tl__field--s"><span>Number of winners</span><input className="input" type="number" min={1} max={Math.max(1, pool.length)} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} /></label>
        <button className="btn" onClick={drawWinners} disabled={pool.length < 1}>Draw winners</button>
        <div className="tl__out" aria-live="polite">{winners.length ? <><span className="tl__lbl">Winner{winners.length > 1 ? 's' : ''}</span><ol className="owe owe--n">{winners.map((w) => <li key={w}><b>{w}</b></li>)}</ol><ResultActions text={`🎉 Giveaway winner${winners.length > 1 ? 's' : ''}: ${winners.join(', ')}. Drawn fairly with day2day.fun`} title="Giveaway winners" /></> : <p className="tl__empty">Paste your list and draw.</p>}</div>
      </div>)}
    </div>
  );
}
