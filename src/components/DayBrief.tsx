import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { usePersist, today } from '../lib/persist';

type Hab = { day: string; done: Record<string, boolean>; base: Record<string, number> };
type Spend = { amt: number; day: string }[];
const SYM: Record<string, string> = { USD: '$', NGN: '₦', GBP: '£', EUR: '€', INR: '₹', KES: 'KSh', GHS: 'GH₵', ZAR: 'R', JPY: '¥', CAD: 'CA$', AUD: 'A$' };

/** Before 5pm: a short morning brief. After: an evening recap with a card you can share. Built from what is saved on this device. */
export default function DayBrief() {
  const [hab] = usePersist<Hab>('d2d-habits-v2', { day: today(), done: {}, base: {} });
  const [mood] = usePersist<Record<string, number>>('d2d-mood-v2', {});
  const [money] = usePersist<Spend>('d2d-money-v2', []);
  const [hr, setHr] = useState<number | null>(null); const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => { setHr(new Date().getHours()); }, []);
  if (hr === null) return <div className="widget glass brief" aria-hidden="true"><i className="skel skel--line" /><i className="skel skel--line" /></div>;
  const t = today(); const done = hab.day === t ? Object.values(hab.done ?? {}).filter(Boolean).length : 0;
  const best = Math.max(0, ...Object.values(hab.base ?? {}));
  const spent = money.filter((e) => e.day === t).reduce((a, e) => a + e.amt, 0); const m = mood[t];
  let cur = 'USD'; try { cur = localStorage.getItem('d2d-currency') || 'USD'; } catch { /* default */ }
  const fmt = (v: number) => `${SYM[cur] ?? ''}${v.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  const evening = hr >= 17;
  const share = async () => {
    const c = cv.current!; const x = c.getContext('2d')!; c.width = 1080; c.height = 1350;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0b0820'); g.addColorStop(.6, '#3b1f7a'); g.addColorStop(1, '#ff8a5c'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = '#fff4dc'; x.font = '600 38px system-ui'; x.fillText(new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase(), 80, 140);
    x.font = '800 240px system-ui'; x.fillText(String(done), 80, 420); x.font = '600 52px system-ui'; x.fillText(done === 1 ? 'habit done today' : 'habits done today', 80, 500);
    x.font = '500 46px system-ui'; const rows = [best ? `Longest streak: ${best} day${best > 1 ? 's' : ''}` : 'Streak: just getting started', m ? `Mood today: ${m} out of 5` : 'Mood: not logged', spent ? `Spent today: ${fmt(spent)}` : 'Spending: nothing logged'];
    rows.forEach((r, i) => x.fillText(r, 80, 660 + i * 90)); x.font = '500 40px system-ui'; x.globalAlpha = .85; x.fillText('Make today yours. Free at day2day.fun', 80, 1230); x.globalAlpha = 1;
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/png')); const file = new File([blob], 'my-day-day2day.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: 'My day on day2day https://day2day.fun/' }); window.dispatchEvent(new Event('d2d:success')); return; } catch { /* cancelled: fall back to download */ } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); window.dispatchEvent(new Event('d2d:success'));
  };
  return (
    <section className="widget glass brief" aria-labelledby="brief-h">
      <div className="widget__head"><b id="brief-h"><Icon name={evening ? 'moon' : 'sunrise'} size={18} /> {evening ? 'Evening recap' : 'Morning brief'}</b><span>{new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div>
      {evening ? (
        <>
          <ul className="brief__list">
            <li><Icon name="sprout" size={16} /> {done} habit{done === 1 ? '' : 's'} done today</li>
            <li><Icon name="chat" size={16} /> {m ? `Mood logged: ${m} out of 5` : 'No mood logged yet. Takes ten seconds.'}</li>
            <li><Icon name="receipt" size={16} /> {spent ? `Spent today: ${fmt(spent)}` : 'Nothing spent or logged today'}</li>
          </ul>
          <div className="tl__row"><button className="btn" onClick={share}><Icon name="share" size={16} /> Share today’s card</button><a className="btn btn--ghost" href="#mood">Log my mood</a></div>
          <canvas ref={cv} hidden />
        </>
      ) : (
        <>
          <ul className="brief__list">
            <li><Icon name="sprout" size={16} /> {done ? `${done} habit${done === 1 ? '' : 's'} already done` : 'Pick one small habit to tick off first'}{best ? `, best streak ${best} day${best > 1 ? 's' : ''}` : ''}</li>
            <li><Icon name="target" size={16} /> One thing that matters today: write it on your list below</li>
            <li><Icon name="timer" size={16} /> Try a 25 minute focus block before lunch</li>
          </ul>
          <div className="tl__row"><a className="btn" href="/tools/pomodoro-timer/">Start focus</a><a className="btn btn--ghost" href="#plan-h">See my plan</a></div>
        </>
      )}
    </section>
  );
}
