import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import SantaChat from './SantaChat';

const KEY = 'd2d-festive';
const isSeason = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 3);

/** December cheer: greeting ribbon, gentle snowfall and a toggle. Defaults on in the season. */
export default function Festive() {
  const season = isSeason();
  const [on, setOn] = useState(false);
  const [name, setName] = useState('');
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    setOn(saved === null ? season : saved === '1');
    supabase?.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) setName(((u.user_metadata?.name as string) || (u.email ?? '').split('@')[0] || '').slice(0, 24));
    });
  }, [season]);

  useEffect(() => {
    document.documentElement.classList.toggle('festive', on);
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch {}
  }, [on]);

  useEffect(() => {
    const c = cv.current;
    if (!on || !c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let w = 0, h = 0, raf = 0;
    const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, s: 0.25 + Math.random() * 0.7, d: Math.random() * 6 }));
    const fit = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    fit(); addEventListener('resize', fit);
    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (const f of flakes) {
        f.y += f.s * 0.0016; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        ctx.beginPath(); ctx.arc((f.x + Math.sin(t / 1800 + f.d) * 0.012) * w, f.y * h, f.r, 0, 6.3); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
  }, [on]);

  const now = new Date();
  const xmas = new Date(now.getFullYear(), 11, 25);
  const days = Math.ceil((xmas.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5);
  const line = days > 0 ? `${days} day${days === 1 ? '' : 's'} to Christmas` : days === 0 ? 'Merry Christmas!' : 'Happy new year!';

  return (
    <>
      {on && <canvas ref={cv} className="snow" aria-hidden="true" />}
      {on && (
        <p className="festive-ribbon" role="status">
          🎄 Happy holidays{name ? `, ${name}` : ''}! <span>{line}. Make a small kindness part of today.</span>
        </p>
      )}
      {on && <SantaChat />}
      <button className="festive-tg" type="button" aria-pressed={on} onClick={() => setOn((v) => !v)} title="Toggle festive mode">
        <span aria-hidden="true">{on ? '🎄' : '❄️'}</span> Festive {on ? 'on' : 'off'}
      </button>
    </>
  );
}
