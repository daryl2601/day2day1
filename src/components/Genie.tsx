import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { authToken } from '../lib/sync';
import { today } from '../lib/persist';
import { GREETING, WISHES, CARE, dailyWhisper, isDistress, localReply, cleanReply, partOfDay, type Reply, type WeatherHint } from '../lib/genie';

const REST_KEY = 'd2dgenie-rest'; // hide for the rest of today
const SEEN_KEY = 'd2dgenie-seen'; // last day the full intro played
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

export default function Genie() {
  const [hidden, setHidden] = useState(true);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<'ask' | 'think' | 'reply'>('ask');
  const [reply, setReply] = useState<Reply | null>(null);
  const [text, setText] = useState('');
  const [added, setAdded] = useState(false);
  const [greet, setGreet] = useState('');
  const [whisper, setWhisper] = useState('');
  const wrap = useRef<HTMLDivElement>(null);
  const sparks = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const flying = useRef(false);
  const flights = useRef(0);
  const reduced = useRef(false);
  const tween = useRef<gsap.core.Tween | null>(null);

  const perch = () => ({ x: window.innerWidth < 640 ? 6 : 22, y: window.innerHeight - (window.innerWidth < 640 ? 150 : 190) });

  const spark = useCallback((x: number, y: number) => {
    const host = sparks.current; if (!host || reduced.current) return;
    if (host.childElementCount > 26) return;
    const s = document.createElement('i');
    s.className = 'genie__spark';
    host.appendChild(s);
    gsap.fromTo(s, { x: x + 30 + Math.random() * 30, y: y + 90 + Math.random() * 40, scale: 0.4 + Math.random() * 0.9, opacity: 1, rotate: Math.random() * 90 },
      { y: `+=${30 + Math.random() * 50}`, x: `+=${(Math.random() - 0.5) * 40}`, opacity: 0, rotate: '+=120', duration: 1.1 + Math.random() * 0.8, ease: 'power1.out', onComplete: () => s.remove() });
  }, []);

  /** Fly along a gentle wave from one side of the screen to the other, dropping sparkles. */
  const flyPath = useCallback((from: { x: number; y: number }, to: { x: number; y: number }, lift: number, secs: number, done?: () => void) => {
    const el = wrap.current; if (!el) return;
    flying.current = true;
    const o = { t: 0 };
    let lastX = from.x, lastSpark = 0;
    tween.current = gsap.to(o, {
      t: 1, duration: secs, ease: 'sine.inOut',
      onUpdate: () => {
        const x = from.x + (to.x - from.x) * o.t;
        const y = from.y + (to.y - from.y) * o.t - Math.sin(o.t * Math.PI) * lift + Math.sin(o.t * Math.PI * 4) * 22 * (1 - o.t * 0.5);
        gsap.set(el, { x, y, rotate: Math.max(Math.min((x - lastX) * 0.9, 10), -10) });
        lastX = x;
        const now = performance.now();
        if (now - lastSpark > 70) { lastSpark = now; spark(x, y); }
      },
      onComplete: () => { flying.current = false; gsap.set(el, { rotate: 0 }); done?.(); },
    });
  }, [spark]);

  const land = useCallback(() => { const p = perch(); gsap.set(wrap.current, { x: p.x, y: p.y, rotate: 0 }); }, []);

  const intro = useCallback(() => {
    const p = perch(), H = window.innerHeight;
    flyPath({ x: -170, y: H * 0.22 }, p, H * 0.18, 5.2, () => { if (!openRef.current && get(SEEN_KEY) !== today()) { set(SEEN_KEY, today()); openGenie(); } });
  }, [flyPath]);

  const flyBy = useCallback(() => {
    if (flying.current || openRef.current || reduced.current || document.hidden || flights.current >= 3) return;
    flights.current++;
    const p = perch(), W = window.innerWidth, H = window.innerHeight;
    flyPath(p, { x: W + 170, y: H * 0.2 }, H * 0.42, 6.5, () => flyPath({ x: -170, y: H * 0.3 }, p, H * 0.15, 5.5));
  }, [flyPath]);

  function openGenie() {
    if (flying.current) { tween.current?.kill(); flying.current = false; const p = perch(); gsap.to(wrap.current, { x: p.x, y: p.y, rotate: 0, duration: 0.7, ease: 'power2.out' }); }
    const part = partOfDay();
    setGreet(GREETING[part]);
    setWhisper(dailyWhisper(today()));
    setStage('ask'); setReply(null); setAdded(false); setText('');
    openRef.current = true; setOpen(true);
  }
  const closeGenie = () => { openRef.current = false; setOpen(false); };

  /* ---- boot ---- */
  useEffect(() => {
    if (get(REST_KEY) === today()) return;
    setHidden(false);
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => {
      if (!wrap.current) return;
      if (reduced.current) { land(); return; }
      gsap.set(wrap.current, { x: -200, y: window.innerHeight * 0.2 });
      intro();
    }, 1800);
    const onResize = () => { if (!flying.current) land(); };
    window.addEventListener('resize', onResize);
    const every = window.setInterval(flyBy, 70000);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && openRef.current) closeGenie(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); clearInterval(every); window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey); tween.current?.kill(); };
  }, []);

  /* ---- wishes ---- */
  const wish = async (raw: string) => {
    const w = raw.trim().slice(0, 200);
    if (!w) return;
    setStage('think'); setAdded(false);
    if (isDistress(w)) { setReply(CARE); setStage('reply'); return; }
    const wx = (window as unknown as { __d2dWx?: WeatherHint }).__d2dWx ?? null;
    let out: Reply | null = null;
    try {
      const token = await authToken();
      if (token) {
        const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 4500);
        const res = await fetch('/api/wish', {
          method: 'POST', signal: ctl.signal,
          headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
          body: JSON.stringify({ wish: w, part: partOfDay(), weather: wx ? `${wx.label}, ${wx.temp}C, rain ${wx.rain}%` : '' }),
        });
        clearTimeout(timer);
        if (res.ok) out = cleanReply(await res.json());
      }
    } catch { /* the on-device Dayo answers instead */ }
    await new Promise((r) => setTimeout(r, 650));
    setReply(out ?? localReply(w, wx));
    setStage('reply');
  };
  const submit = (e: FormEvent) => { e.preventDefault(); wish(text); };
  const addStep = () => { if (!reply) return; window.dispatchEvent(new CustomEvent('d2d:intent', { detail: { kind: 'task', text: reply.step.slice(0, 70) } })); setAdded(true); };
  const rest = () => { set(REST_KEY, today()); closeGenie(); gsap.to(wrap.current, { x: window.innerWidth + 200, y: -100, duration: 1.4, ease: 'power2.in', onComplete: () => setHidden(true) }); };

  if (hidden) return null;

  return (
    <>
      <div className="genie__sparks" ref={sparks} aria-hidden="true" />
      <div className="genie" ref={wrap}>
        <button className="genie__btn" onClick={() => (open ? closeGenie() : openGenie())} aria-label="Dayo, your daily wish spirit. Open to make a wish." aria-expanded={open}>
          <svg className="genie__svg" viewBox="0 0 120 170" width="104" height="147" aria-hidden="true">
            <defs>
              <linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" /><stop offset=".55" stopColor="#ff8fb3" /><stop offset="1" stopColor="#7d6bff" stopOpacity=".55" /></linearGradient>
              <radialGradient id="gHead" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#fff3df" /><stop offset="1" stopColor="#ffc9a0" /></radialGradient>
            </defs>
            <g className="genie__bob">
              <path className="genie__tail" d="M60 76 C28 78 26 116 46 132 C56 140 50 154 36 162 C64 166 88 152 76 132 C98 112 92 76 60 76 Z" fill="url(#gBody)" />
              <g className="genie__hand genie__hand--l"><ellipse cx="29" cy="98" rx="9" ry="8" fill="url(#gHead)" /></g>
              <g className="genie__hand genie__hand--r"><ellipse cx="91" cy="98" rx="9" ry="8" fill="url(#gHead)" /></g>
              <circle cx="60" cy="52" r="29" fill="url(#gHead)" />
              <path d="M36 40 C40 14 80 14 84 40 C74 30 46 30 36 40 Z" fill="#7d6bff" />
              <path d="M60 4 L63 13 L72 16 L63 19 L60 28 L57 19 L48 16 L57 13 Z" fill="#ffd36e" className="genie__gem" />
              <g className="genie__eyes"><ellipse cx="49" cy="56" rx="4.2" ry="5.6" fill="#2a1646" /><ellipse cx="71" cy="56" rx="4.2" ry="5.6" fill="#2a1646" /><circle cx="50.4" cy="54" r="1.5" fill="#fff" /><circle cx="72.4" cy="54" r="1.5" fill="#fff" /></g>
              <ellipse cx="42" cy="66" rx="5" ry="3" fill="#ff8fb3" opacity=".5" /><ellipse cx="78" cy="66" rx="5" ry="3" fill="#ff8fb3" opacity=".5" />
              <path d="M52 68 Q60 76 68 68" fill="none" stroke="#2a1646" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          </svg>
        </button>
      </div>

      {open && (
        <div className="genie__bubble" role="dialog" aria-label="Dayo" aria-live="polite">
          <button className="genie__x" onClick={closeGenie} aria-label="Close">×</button>
          {stage === 'ask' && (
            <>
              <p className="genie__hi">{greet}</p>
              <p className="genie__whisper"><span>Today’s whisper</span>{whisper}</p>
              <div className="genie__chips">{WISHES.map((w) => <button key={w.id} className="chip" onClick={() => wish(w.text)}>{w.label}</button>)}</div>
              <form onSubmit={submit} className="genie__form">
                <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Or type your own wish…" maxLength={200} aria-label="Your wish" autoFocus />
                <button className="btn" type="submit">Wish</button>
              </form>
              <button className="linkbtn" onClick={rest}>Let Dayo rest for today</button>
            </>
          )}
          {stage === 'think' && <p className="genie__think" role="status">Dayo is thinking<span>.</span><span>.</span><span>.</span></p>}
          {stage === 'reply' && reply && (
            <>
              <p className={`genie__line${reply.care ? ' is-care' : ''}`}>{reply.line}</p>
              <p className="genie__step"><b>{reply.care ? 'Please' : 'Tiny step'}</b>{reply.step}</p>
              <div className="genie__row">
                {!reply.care && <button className="btn" onClick={addStep} disabled={added}>{added ? 'Added ✓' : '+ Add to my list'}</button>}
                <button className="btn btn--ghost" onClick={() => { setStage('ask'); setReply(null); setText(''); }}>Another wish</button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
