import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { authToken } from '../lib/sync';
import { today } from '../lib/persist';
import { CARE, dailyWhisper, isDistress, partOfDay, openingMessage, coachReply, type Msg, type ChatCtx, type WeatherHint } from '../lib/genie';

const REST_KEY = 'd2dgenie-rest'; // hide for the rest of today
const SEEN_KEY = 'd2dgenie-seen'; // last day the full intro played
const CHAT_KEY = 'd2dgenie-chat'; // this visit's conversation (not synced, not kept after the tab closes)
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

export default function Genie() {
  const [hidden, setHidden] = useState(true);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [search, setSearch] = useState(true);
  const [notice, setNotice] = useState('');
  const [teaser, setTeaser] = useState(false);
  const [whisper, setWhisper] = useState('');
  const [added, setAdded] = useState<Record<number, boolean>>({});
  const log = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const sparks = useRef<HTMLDivElement>(null);
  const openRef = useRef(false);
  const flying = useRef(false);
  const flights = useRef(0);
  const reduced = useRef(false);
  const tween = useRef<gsap.core.Tween | null>(null);

  const perch = () => (window.innerWidth < 640 ? { x: window.innerWidth - 66, y: window.innerHeight - 104 } : { x: 22, y: window.innerHeight - 190 });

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
    flyPath({ x: -170, y: H * 0.22 }, p, H * 0.18, 5.2, () => { if (!openRef.current && get(SEEN_KEY) !== today()) { set(SEEN_KEY, today()); setTeaser(true); window.setTimeout(() => setTeaser(false), 9000); } });
  }, [flyPath]);

  const flyBy = useCallback(() => {
    if (flying.current || openRef.current || reduced.current || window.innerWidth < 900 || document.hidden || flights.current >= 3) return;
    flights.current++;
    const p = perch(), W = window.innerWidth, H = window.innerHeight;
    flyPath(p, { x: W + 170, y: H * 0.2 }, H * 0.42, 6.5, () => flyPath({ x: -170, y: H * 0.3 }, p, H * 0.15, 5.5));
  }, [flyPath]);

  function openGenie() {
    if (flying.current) { tween.current?.kill(); flying.current = false; const p = perch(); gsap.to(wrap.current, { x: p.x, y: p.y, rotate: 0, duration: 0.7, ease: 'power2.out' }); }
    setTeaser(false);
    setWhisper(dailyWhisper(today()));
    setMsgs((cur) => {
      if (cur.length) return cur;
      try { const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY) || '[]') as Msg[]; if (saved.length) return saved; } catch {}
      return [openingMessage(partOfDay())];
    });
    authToken().then((t) => setSignedIn(!!t));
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
      if (reduced.current || window.innerWidth < 900) { land(); return; }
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

  /* ---- conversation ---- */
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' });
    if (msgs.length) { try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(msgs.slice(-24))); } catch {} }
  }, [msgs, busy, open]);

  const readCtx = (): ChatCtx => {
    const w = window as unknown as { __d2dWx?: WeatherHint; __d2dPlace?: string };
    const rd = <T,>(k: string, d: T): T => { try { const r = localStorage.getItem(k); return r ? (JSON.parse(r) as T) : d; } catch { return d; } };
    const habits = rd<{ done?: Record<string, boolean> }>('d2d-habits-v2', {});
    const now = new Date();
    return {
      localTime: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      part: partOfDay(),
      place: w.__d2dPlace,
      weather: w.__d2dWx ? `${w.__d2dWx.label}, ${w.__d2dWx.temp}C, rain chance ${w.__d2dWx.rain}%` : undefined,
      openTasks: rd<{ text: string; done: boolean }[]>('d2d-todos-v1', []).filter((t) => !t.done).map((t) => t.text).slice(0, 6),
      habitsLeft: ['water', 'move', 'read', 'call'].filter((h) => !habits.done?.[h]),
    };
  };

  const send = async (raw: string) => {
    const t = raw.trim().slice(0, 600);
    if (!t || busy) return;
    setText(''); setNotice('');
    const next: Msg[] = [...msgs.map((m) => ({ ...m, quick: undefined })), { role: 'user', text: t }];
    setMsgs(next); setBusy(true);
    if (isDistress(t)) { await new Promise((r) => setTimeout(r, 500)); setMsgs([...next, { role: 'dayo', text: `${CARE.line}\n\n${CARE.step}`, care: true }]); setBusy(false); return; }

    const ctx = readCtx();
    let got: Msg | null = null;
    try {
      const token = await authToken();
      setSignedIn(!!token);
      if (token) {
        const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 28000);
        const res = await fetch('/api/chat', {
          method: 'POST', signal: ctl.signal,
          headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
          body: JSON.stringify({ messages: next.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', text: m.text })), ctx, search }),
        });
        clearTimeout(timer);
        if (res.ok) {
          const j = await res.json();
          if (j.care) got = { role: 'dayo', text: `${CARE.line}\n\n${CARE.step}`, care: true };
          else if (typeof j.reply === 'string' && j.reply) got = { role: 'dayo', text: j.reply.slice(0, 1400), quick: Array.isArray(j.quick) ? j.quick.slice(0, 3).map(String) : [], task: j.task || undefined, sources: Array.isArray(j.sources) ? j.sources.filter((x: { url?: string }) => /^https:\/\//.test(x?.url ?? '')).slice(0, 4) : [], searched: !!j.searched };
        } else setNotice(res.status === 401 ? 'Your session expired, so this answer is from on-device Dayo. Sign in again for the full conversation.' : 'The AI is resting for a moment, so this answer is from on-device Dayo.');
      }
    } catch { setNotice('Could not reach the AI, so this answer is from on-device Dayo.'); }

    if (!got) {
      await new Promise((r) => setTimeout(r, 600));
      const c = coachReply(next, { weather: ctx.weather });
      got = { role: 'dayo', text: c.text, quick: c.quick, task: c.task };
    }
    setMsgs([...next, got]);
    setBusy(false);
  };

  const addTask = (i: number, task: string) => { window.dispatchEvent(new CustomEvent('d2d:intent', { detail: { kind: 'task', text: task.slice(0, 70) } })); setAdded((a) => ({ ...a, [i]: true })); };
  const restart = () => { setMsgs([openingMessage(partOfDay())]); setAdded({}); setNotice(''); try { sessionStorage.removeItem(CHAT_KEY); } catch {} };
  const rest = () => { set(REST_KEY, today()); closeGenie(); gsap.to(wrap.current, { x: window.innerWidth + 200, y: -100, duration: 1.4, ease: 'power2.in', onComplete: () => setHidden(true) }); };
  const submit = (e: FormEvent) => { e.preventDefault(); send(text); };

  if (hidden) return null;
  const lastIdx = msgs.length - 1;

  return (
    <>
      <div className="genie__sparks" ref={sparks} aria-hidden="true" />
      <div className="genie" ref={wrap}>
        {teaser && !open && <button className="genie__teaser" onClick={openGenie}>Hi, I’m Dayo. Want to talk something through?</button>}
        <button className="genie__btn" onClick={() => (open ? closeGenie() : openGenie())} aria-label="Dayo, your friendly thinking partner. Open to chat." aria-expanded={open}>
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
        <section className="gchat" role="dialog" aria-label="Chat with Dayo">
          <header className="gchat__head">
            <div><b>Dayo</b><small>{signedIn ? 'Your thinking partner' : 'On-device mode'}</small></div>
            <div className="gchat__tools">
              <button onClick={restart} aria-label="Start a new chat" title="New chat">↺</button>
              <button onClick={closeGenie} aria-label="Close chat">×</button>
            </div>
          </header>
          <div className="gchat__log" ref={log} aria-live="polite">
            {msgs.length <= 1 && <p className="gchat__whisper"><span>Today’s whisper</span>{whisper}</p>}
            {msgs.map((m, i) => (
              <div key={i} className={`gmsg gmsg--${m.role}${m.care ? ' is-care' : ''}`}>
                <p>{m.text}</p>
                {m.task && m.role === 'dayo' && <button className="chip" onClick={() => addTask(i, m.task!)} disabled={!!added[i]}>{added[i] ? 'Added ✓' : `+ Add to list: ${m.task.slice(0, 40)}${m.task.length > 40 ? '…' : ''}`}</button>}
                {m.sources && m.sources.length > 0 && (
                  <small className="gmsg__src">{m.searched ? 'Checked online · ' : ''}{m.sources.map((x, k) => <a key={k} href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a>)}</small>
                )}
              </div>
            ))}
            {busy && <div className="gmsg gmsg--dayo"><p className="genie__think" role="status">Dayo is thinking<span>.</span><span>.</span><span>.</span></p></div>}
            {!busy && msgs[lastIdx]?.role === 'dayo' && msgs[lastIdx].quick && msgs[lastIdx].quick!.length > 0 && !msgs[lastIdx].care && (
              <div className="gchat__quick">{msgs[lastIdx].quick!.map((q, k) => <button key={k} className="chip" onClick={() => (/sign me in/i.test(q) ? (window.location.href = '/login/') : send(q))}>{q}</button>)}</div>
            )}
            {notice && <p className="hint">{notice}</p>}
          </div>
          <form onSubmit={submit} className="gchat__form">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell Dayo what’s on your mind…" maxLength={600} aria-label="Message to Dayo" autoFocus />
            <button className="btn" type="submit" disabled={busy || !text.trim()}>Send</button>
          </form>
          <footer className="gchat__foot">
            {signedIn ? <label><input type="checkbox" checked={search} onChange={(e) => setSearch(e.target.checked)} /> Check what’s current online</label> : <span>Answers right now, no sign-in needed. <a href="/login/">Sign in</a> once (same login everywhere) for the full AI that checks what’s trending.</span>}
            <button className="linkbtn" onClick={rest}>Rest for today</button>
          </footer>
        </section>
      )}
    </>
  );
}
