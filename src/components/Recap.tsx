import { useEffect, useMemo, useRef, useState } from 'react';
import { usePersist, today, dayDiff } from '../lib/persist';
import { supabase } from '../lib/supabase';

type Hab = { day: string; done: Record<string, boolean>; base: Record<string, number> };
type Money = { amt: number; day: string }[];
const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** Daily check-in streak, a weekly recap, and a shareable card of your week. All computed on this device. */
export default function Recap() {
  const [visits, setVisits] = usePersist<string[]>('d2d-visits-v1', []);
  const [hab] = usePersist<Hab>('d2d-habits-v2', { day: today(), done: {}, base: {} });
  const [mood] = usePersist<Record<string, number>>('d2d-mood-v2', {});
  const [money] = usePersist<Money>('d2d-money-v2', []);
  const [ref, setRef] = useState('');
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => { const t = today(); setVisits((v) => (v.includes(t) ? v : [...v, t].slice(-120))); }, []);
  useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => { const id = data.session?.user.id; if (id) setRef(id.replace(/-/g, '').slice(0, 8)); });
  }, []);

  const streak = useMemo(() => {
    const set = new Set(visits); let n = 0;
    for (let i = set.has(today()) ? 0 : 1; set.has(ago(i)); i++) n++;
    return n;
  }, [visits]);
  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => ago(6 - i));
    const moods = days.map((d) => mood[d]).filter(Boolean) as number[];
    const avg = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : 0;
    const spent = money.filter((e) => days.includes(e.day)).reduce((a, e) => a + e.amt, 0);
    const best = Math.max(0, ...Object.values(hab.base ?? {}), Object.values(hab.done ?? {}).filter(Boolean).length);
    return { days, active: days.filter((d) => visits.includes(d)), avg, moods: moods.length, spent, best };
  }, [visits, mood, money, hab]);

  const note = week.moods === 0 ? 'Log your mood a few days and I can spot a pattern.' : week.avg >= 4 ? 'A bright week. Notice what helped and repeat it.' : week.avg >= 3 ? 'A steady week. Small, kind routines are working.' : 'A heavier week. Be gentle: sleep, water, one small win a day.';

  const card = async (share: boolean) => {
    const c = cv.current!; const x = c.getContext('2d')!;
    c.width = 1080; c.height = 1350;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0b0820'); g.addColorStop(.6, '#4a1f7a'); g.addColorStop(1, '#ff8a5c');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = '#fff4dc'; x.font = '600 38px system-ui'; x.fillText('MY WEEK ON DAY2DAY', 80, 140);
    x.font = '800 220px system-ui'; x.fillText(String(streak), 80, 420);
    x.font = '600 52px system-ui'; x.fillText(streak === 1 ? 'day check-in streak' : 'day check-in streak', 80, 500);
    x.font = '500 46px system-ui';
    const rows = [`${week.active.length}/7 days showed up`, week.moods ? `Mood average ${week.avg.toFixed(1)} / 5` : 'Mood: just getting started', `Best habit streak: ${week.best} day${week.best === 1 ? '' : 's'}`];
    rows.forEach((r, i) => x.fillText(r, 80, 660 + i * 90));
    x.font = '500 40px system-ui'; x.globalAlpha = .85; x.fillText('Make today yours. Free at day2day.fun', 80, 1230); x.globalAlpha = 1;
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png'));
    const file = new File([blob], 'my-week-day2day.png', { type: 'image/png' });
    if (share && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: `My week on day2day: ${streak}-day streak! https://day2day.fun/${ref ? '?ref=' + ref : ''}` }); return; } catch {} }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  };

  const invite = `${typeof location !== 'undefined' ? location.origin : 'https://day2day.fun'}/${ref ? '?ref=' + ref : ''}`;
  const [copied, setCopied] = useState(false);
  return (
    <section className="widget glass recap" aria-labelledby="recap-h">
      <div className="widget__head"><b id="recap-h">Your week</b><span>{streak} day streak</span></div>
      <div className="recap__dots" aria-label="Days you showed up this week">
        {week.days.map((d) => <i key={d} className={visits.includes(d) ? 'on' : ''} title={d} />)}
      </div>
      <p className="recap__line">Showed up <b>{week.active.length}/7</b> days · mood {week.moods ? <b>{week.avg.toFixed(1)}/5</b> : '–'} · spent <b>{week.spent.toLocaleString(undefined, { maximumFractionDigits: 2 })}</b></p>
      <p className="recap__note">{note}</p>
      <div className="recap__row">
        <button className="btn btn--ghost" onClick={() => card(true)}>Share my week</button>
        <button className="btn btn--ghost" onClick={async () => { try { await navigator.clipboard.writeText(`Try day2day, a free app for habits, focus and a day that fits you: ${invite}`); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} }}>{copied ? 'Invite copied ✓' : 'Copy invite link'}</button>
      </div>
      <canvas ref={cv} hidden />
    </section>
  );
}
