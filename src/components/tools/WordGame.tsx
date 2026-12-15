import { useEffect, useMemo, useRef, useState } from 'react';
import { WORDS } from './words';
import { usePersist } from '../../lib/persist';

const key = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayNo = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); };
const answer = () => { const n = WORDS.length; return WORDS[((dayNo() * 7919 + 13) % n + n) % n]; };
type St = 'right' | 'near' | 'miss';
const score = (g: string, a: string): St[] => {
  const r: St[] = Array(5).fill('miss'); const left: Record<string, number> = {};
  for (let i = 0; i < 5; i++) { if (g[i] === a[i]) r[i] = 'right'; else left[a[i]] = (left[a[i]] || 0) + 1; }
  for (let i = 0; i < 5; i++) if (r[i] !== 'right' && left[g[i]] > 0) { r[i] = 'near'; left[g[i]]--; }
  return r;
};
const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

export default function WordGame() {
  const [st, setSt] = usePersist('d2d-word-v1', { day: '', guesses: [] as string[], played: 0, wins: 0, streak: 0, best: 0, last: '' });
  const [cur, setCur] = useState(''); const [msg, setMsg] = useState(''); const ans = useMemo(answer, []);
  const today = key(); const guesses = st.day === today ? st.guesses : [];
  const won = guesses.includes(ans), over = won || guesses.length >= 6;
  const stRef = useRef(st); stRef.current = st; const curRef = useRef(cur); curRef.current = cur;

  const submit = () => {
    const g = curRef.current.toLowerCase(); const s = stRef.current;
    if (g.length < 5) { setMsg('Not enough letters'); return; }
    const gs = s.day === today ? s.guesses : []; if (gs.length >= 6 || gs.includes(ans)) return;
    const next = [...gs, g]; const w = g === ans, fin = w || next.length >= 6;
    let streak = s.streak; if (fin) streak = w ? (s.last === prevDay() ? s.streak + 1 : 1) : 0;
    setSt({ ...s, day: today, guesses: next, played: s.played + (fin ? 1 : 0), wins: s.wins + (w ? 1 : 0), streak, best: Math.max(s.best, streak), last: fin ? today : s.last });
    setCur(''); setMsg(w ? 'Brilliant! 🎉' : fin ? `The word was ${ans.toUpperCase()}` : '');
  };
  const prevDay = () => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const type = (ch: string) => { if (over) return; if (ch === '⌫') setCur((c) => c.slice(0, -1)); else if (ch === 'ENTER') submit(); else setCur((c) => (c.length < 5 ? c + ch.toLowerCase() : c)); setMsg(''); };
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target as HTMLElement; if (t.closest('button') && e.key === 'Enter') return;
      if (e.key === 'Enter') type('ENTER'); else if (e.key === 'Backspace') type('⌫'); else if (/^[a-zA-Z]$/.test(e.key)) type(e.key.toUpperCase()); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }); // eslint-disable-line
  const keyState: Record<string, St> = {}; guesses.forEach((g) => score(g, ans).forEach((s, i) => { const c = g[i]; if (s === 'right' || (s === 'near' && keyState[c] !== 'right') || (!keyState[c])) keyState[c] = s; }));
  const grid = guesses.map((g) => score(g, ans).map((s) => ({ right: '🟩', near: '🟨', miss: '⬛' }[s])).join('')).join('\n');
  const share = `Daily Word #${dayNo() + 1} ${won ? guesses.length : 'X'}/6\n${grid}\nday2day.fun/tools/daily-word-game`;
  const [copied, setCopied] = useState('');
  const doShare = async () => { try { if (navigator.share) { await navigator.share({ text: share }); return; } await navigator.clipboard.writeText(share); setCopied('Copied!'); setTimeout(() => setCopied(''), 1800); } catch {} };

  return (
    <div className="tl wg">
      <div className="wg__grid" role="grid" aria-label="Word guesses">
        {Array.from({ length: 6 }, (_, r) => { const g = guesses[r]; const sc = g ? score(g, ans) : null; const text = g ?? (r === guesses.length ? cur : '');
          return (<div className="wg__row" role="row" key={r}>{Array.from({ length: 5 }, (_, c) => <span key={c} role="gridcell" className={`wg__t ${sc ? 'is-' + sc[c] : ''} ${!g && text[c] ? 'is-fill' : ''}`} style={{ animationDelay: `${c * 90}ms` }} aria-label={g ? `${text[c]?.toUpperCase()}, ${sc![c] === 'right' ? 'correct' : sc![c] === 'near' ? 'in word, wrong place' : 'not in word'}` : text[c] ? text[c].toUpperCase() : 'empty'}>{text[c]?.toUpperCase() ?? ''}</span>)}</div>); })}
      </div>
      <p className="tl__sub wg__msg" role="status" aria-live="polite">{msg || (over ? '' : `Guess ${guesses.length + 1} of 6`)}</p>
      <div className="wg__kb" aria-label="On-screen keyboard">
        {ROWS.map((row, i) => <div key={i} className="wg__krow">{i === 2 && <button className="wg__k wg__k--w" onClick={() => type('ENTER')}>Enter</button>}
          {row.split('').map((k) => <button key={k} className={`wg__k ${keyState[k.toLowerCase()] ? 'is-' + keyState[k.toLowerCase()] : ''}`} onClick={() => type(k)} aria-label={k}>{k}</button>)}
          {i === 2 && <button className="wg__k wg__k--w" onClick={() => type('⌫')} aria-label="Backspace">⌫</button>}</div>)}
      </div>
      {over && <div className="tl__out"><p className="tl__big">{won ? `Solved in ${guesses.length}!` : `The word was ${ans.toUpperCase()}`}</p><pre className="wg__share">{share}</pre>
        <div className="tl__actions"><button className="btn" onClick={doShare}>Share score</button><a className="btn btn--ghost" href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a><a className="btn btn--ghost" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer">X</a><span className="tl__note" role="status">{copied}</span></div>
        <p className="tl__sub">Come back after midnight for a new word.</p></div>}
      <div className="stats stats--s"><div><span>Played</span><b>{st.played}</b></div><div><span>Win rate</span><b>{st.played ? Math.round((st.wins / st.played) * 100) : 0}%</b></div><div><span>Streak</span><b>{st.streak}</b></div><div><span>Best</span><b>{st.best}</b></div></div>
    </div>
  );
}
