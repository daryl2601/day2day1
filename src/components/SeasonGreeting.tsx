import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { GREET } from '../lib/lottie';
import { occasionFor, occasionById, type Occasion, type Theme } from '../lib/seasons';

/** Small designed scene per occasion. Pure SVG, decorative. */
function Art({ theme }: { theme: Theme }) {
  const host = useRef<HTMLDivElement>(null);
  const [lot, setLot] = useState(GREET.has(theme));
  useEffect(() => {
    if (!GREET.has(theme) || !host.current) return;
    let anim: { destroy: () => void } | undefined, dead = false;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('lottie-web/build/player/lottie_light').then((m) => {
      if (dead || !host.current) return;
      const a = m.default.loadAnimation({ container: host.current, renderer: 'svg', loop: !reduce, autoplay: !reduce, path: `/lottie/greet-${theme}.json` });
      a.addEventListener('data_failed', () => setLot(false));
      anim = a;
    }).catch(() => setLot(false));
    return () => { dead = true; anim?.destroy(); };
  }, [theme]);
  if (lot) return <div className="sg__art sg__lottie" ref={host} aria-hidden="true" />;
  return <SvgArt theme={theme} />;
}
function SvgArt({ theme }: { theme: Theme }) {
  const stars = [[30, 24], [210, 18], [150, 40], [60, 70], [236, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill="#fff" opacity=".85" className="sg__tw" style={{ animationDelay: `${i * 0.4}s` }} />);
  const frame = (bg: [string, string], body: JSX.Element) => (
    <svg viewBox="0 0 260 150" className="sg__art" aria-hidden="true" focusable="false">
      <defs><linearGradient id={`g-${theme}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={bg[0]} /><stop offset="1" stopColor={bg[1]} /></linearGradient></defs>
      <rect width="260" height="150" rx="18" fill={`url(#g-${theme})`} />{stars}{body}
    </svg>
  );
  switch (theme) {
    case 'christmas': return frame(['#7a0f2a', '#12342a'], <g>
      {[[40, 20], [95, 12], [205, 30], [235, 14], [20, 70], [245, 84], [70, 44], [190, 8]].map(([x, y], i) => <circle key={`s${i}`} cx={x} cy={y} r={1.8 + (i % 3) * .7} fill="#fff" className="sg__tw" style={{ animationDelay: `${i * .35}s` }} />)}
      <ellipse cx="130" cy="146" rx="96" ry="9" fill="#fff" opacity=".9" />
      <rect x="121" y="118" width="18" height="26" rx="3" fill="#6b3f22" />
      <path d="M130 22 L168 66 H150 L180 100 H158 L194 128 H66 L102 100 H80 L110 66 H92 Z" fill="#1f7a4d" />
      <path d="M130 22 L150 66 H110 Z M110 66 L158 100 H102 Z" fill="#2fa86b" opacity=".55" />
      <path d="M92 66 Q130 82 168 66 M80 100 Q130 118 180 100 M66 128 Q130 148 194 128" stroke="#ffd166" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeDasharray="1 7" />
      <path d="M130 8 l4.4 9.6 10.4 1.2 -7.8 7 2.2 10.2 -9.2 -5.2 -9.2 5.2 2.2 -10.2 -7.8 -7 10.4 -1.2z" fill="#ffd166" className="sg__tw" />
      {[[112, 56, '#ff5d73'], [150, 78, '#6fd3ff'], [104, 104, '#ffd166'], [158, 112, '#ff5d73'], [130, 90, '#fff4cf'], [84, 124, '#6fd3ff'], [176, 126, '#ffd166']].map(([x, y, c], i) => <circle key={`o${i}`} cx={x as number} cy={y as number} r="5" fill={c as string} className="sg__tw" style={{ animationDelay: `${i * .28}s` }} />)}
      <rect x="40" y="124" width="26" height="22" rx="3" fill="#ff5d73" /><rect x="50" y="124" width="6" height="22" fill="#ffd166" /><path d="M53 124c-8-10-14-2-6 0zM53 124c8-10 14-2 6 0z" fill="#ffd166" />
      <rect x="198" y="130" width="22" height="16" rx="3" fill="#6fd3ff" /><rect x="206" y="130" width="6" height="16" fill="#fff" />
    </g>);
    case 'newyear': return frame(['#1b1646', '#5b2a86'], <g stroke="#ffd166" strokeWidth="3" strokeLinecap="round">{[[80, 70, '#ffd166'], [170, 60, '#ff7aa8'], [125, 100, '#6fd3ff']].map(([x, y, c], i) => <g key={i} stroke={c as string} transform={`translate(${x} ${y})`}>{Array.from({ length: 10 }, (_, k) => <line key={k} x1="0" y1="-8" x2="0" y2="-26" transform={`rotate(${k * 36})`} />)}</g>)}</g>);
    case 'eid': case 'ramadan': return frame(['#0e2a47', '#1f6f6b'], <g><path d="M150 34a42 42 0 1 0 22 70a34 34 0 1 1-22-70z" fill="#ffd166" /><path d="M176 56l4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1z" fill="#fff4cf" /><path d="M60 100h30l-4 34H64z" fill="#ffb066" /><rect x="68" y="92" width="14" height="8" rx="2" fill="#ffd166" /><circle cx="75" cy="118" r="7" fill="#fff4cf" opacity=".85" /></g>);
    case 'easter': return frame(['#8bd3c7', '#f7c6e0'], <g><ellipse cx="90" cy="96" rx="26" ry="34" fill="#fff4cf" /><path d="M66 90q12 12 24 0t24 0" stroke="#ff7aa8" strokeWidth="5" fill="none" /><path d="M66 106q12 12 24 0t24 0" stroke="#6fd3ff" strokeWidth="5" fill="none" /><ellipse cx="172" cy="104" rx="22" ry="30" fill="#ffd166" /><circle cx="172" cy="96" r="5" fill="#ff7aa8" /><circle cx="162" cy="112" r="4" fill="#7ad9a7" /><circle cx="182" cy="114" r="4" fill="#6fa8ff" /></g>);
    case 'love': return frame(['#5b1236', '#b3365f'], <g><path d="M130 118C84 88 92 52 116 52c10 0 14 6 14 10 0-4 4-10 14-10 24 0 32 36-14 66z" fill="#ff7a9c" /><path d="M60 110c-18-12-14-26-4-26 5 0 6 3 6 4 0-1 1-4 6-4 10 0 14 14-8 26z" fill="#ffd166" opacity=".9" /></g>);
    case 'nigeria': return frame(['#0a6b3a', '#0a6b3a'], <g><rect x="86" width="88" height="150" fill="#fff" /><path d="M130 30l5 14 15 1-12 9 4 14-12-8-12 8 4-14-12-9 15-1z" fill="#0a6b3a" opacity=".12" /><circle cx="130" cy="75" r="18" fill="none" stroke="#0a6b3a" strokeWidth="3" opacity=".35" /></g>);
    case 'workers': return frame(['#2b3a67', '#e07a3f'], <g><circle cx="130" cy="86" r="26" fill="none" stroke="#ffd166" strokeWidth="10" strokeDasharray="12 7" /><circle cx="130" cy="86" r="14" fill="#fff4cf" /></g>);
    case 'children': return frame(['#3a6ff0', '#ff7aa8'], <g>{[[80, 72, '#ffd166'], [130, 56, '#7ad9a7'], [178, 78, '#ff5d73']].map(([x, y, c], i) => <g key={i}><ellipse cx={x as number} cy={y as number} rx="19" ry="24" fill={c as string} /><path d={`M${x} ${(y as number) + 24}q-6 20 4 40`} stroke="#fff" strokeWidth="2" fill="none" /></g>)}</g>);
  }
}

const KEY = (id: string) => `d2d-greet-${id}-${new Date().getFullYear()}`;

/** A designed seasons-greeting card on real occasions. Once per visit, never blocks the page. */
export default function SeasonGreeting() {
  const [o, setO] = useState<Occasion | null>(null);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const hold = useRef(false);

  useEffect(() => {
    const path = location.pathname.replace(/\/$/, '');
    if (path === '/fresh-start' || path === '/login' || path === '/reset-password') return;
    // test hook: ?greet=eidfitr previews an occasion
    const forced = new URLSearchParams(location.search).get('greet');
    const occ = (forced && occasionById(forced)) || occasionFor();
    if (!occ) return;
    try { if (!forced && localStorage.getItem(KEY(occ.id)) === new Date().toDateString()) return; } catch {}
    let tries = 0, timer = 0;
    const show = () => {
      // wait politely while the welcome popup is on screen
      if (document.querySelector('.welcome') && tries++ < 6) { timer = window.setTimeout(show, 4000); return; }
      try { localStorage.setItem(KEY(occ.id), new Date().toDateString()); } catch {}
      setO(occ);
    };
    timer = window.setTimeout(show, forced ? 600 : 3500);
    supabase?.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) setName(((u.user_metadata?.name as string) || (u.email ?? '').split('@')[0] || '').slice(0, 24));
    });
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!o) return;
    const t = window.setTimeout(() => { if (!hold.current) setO(null); }, 16000);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setO(null); };
    addEventListener('keydown', esc);
    return () => { clearTimeout(t); removeEventListener('keydown', esc); };
  }, [o]);

  if (!o) return null;
  const text = `${o.share} — from day2day.fun`;
  async function share() {
    try {
      if (navigator.share) { await navigator.share({ title: o!.title, text, url: 'https://day2day.fun' }); return; }
      await navigator.clipboard.writeText(`${text} https://day2day.fun`); setNote('Copied. Paste it anywhere.');
    } catch { /* cancelled */ }
  }
  return (
    <aside className={`sg sg--${o.theme}`} role="dialog" aria-modal="false" aria-labelledby="sg-t" onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)} onFocus={() => (hold.current = true)}>
      <Art theme={o.theme} />
      <div className="sg__body">
        <h2 id="sg-t">{o.title}{name ? `, ${name}` : ''}!</h2>
        <p>{o.line}</p>
        <div className="sg__act">
          <button type="button" className="btn" onClick={share}>Send this greeting</button>
          <button type="button" className="btn btn--ghost" onClick={() => setO(null)}>Close</button>
        </div>
        <p className="sg__note" role="status">{note}</p>
      </div>
      <button type="button" className="sg__x" aria-label="Close greeting" onClick={() => setO(null)}>×</button>
    </aside>
  );
}
