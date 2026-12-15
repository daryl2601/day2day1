import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { occasionFor, occasionById, type Occasion, type Theme } from '../lib/seasons';

/** Small designed scene per occasion. Pure SVG, decorative. */
function Art({ theme }: { theme: Theme }) {
  const stars = [[30, 24], [210, 18], [150, 40], [60, 70], [236, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill="#fff" opacity=".85" className="sg__tw" style={{ animationDelay: `${i * 0.4}s` }} />);
  const frame = (bg: [string, string], body: JSX.Element) => (
    <svg viewBox="0 0 260 150" className="sg__art" aria-hidden="true" focusable="false">
      <defs><linearGradient id={`g-${theme}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={bg[0]} /><stop offset="1" stopColor={bg[1]} /></linearGradient></defs>
      <rect width="260" height="150" rx="18" fill={`url(#g-${theme})`} />{stars}{body}
    </svg>
  );
  switch (theme) {
    case 'christmas': return frame(['#7a0f2a', '#1c3b2e'], <g><path d="M130 30l34 44h-20l30 36h-28l24 28h-80l24-28h-28l30-36h-20z" fill="#2f8f5b" /><rect x="124" y="136" width="12" height="10" fill="#7a4a21" /><circle cx="116" cy="82" r="4" fill="#ffd166" /><circle cx="146" cy="104" r="4" fill="#ff5d73" /><circle cx="124" cy="116" r="4" fill="#6fd3ff" /><path d="M130 14l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#ffd166" /></g>);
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
    try { if (!forced && sessionStorage.getItem(KEY(occ.id))) return; } catch {}
    let tries = 0, timer = 0;
    const show = () => {
      // wait politely while the welcome popup is on screen
      if (document.querySelector('.welcome') && tries++ < 6) { timer = window.setTimeout(show, 4000); return; }
      try { sessionStorage.setItem(KEY(occ.id), '1'); } catch {}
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
