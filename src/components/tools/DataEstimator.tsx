import { useMemo } from 'react';
import ResultActions from './ResultActions';
import { usePersist } from '../../lib/persist';

const ACT: { k: string; n: string; gb: number; max: number }[] = [
  { k: 'sd', n: 'Video, standard quality', gb: 0.7, max: 8 }, { k: 'hd', n: 'Video, HD', gb: 2, max: 8 }, { k: 'call', n: 'Video calls', gb: 0.8, max: 6 },
  { k: 'music', n: 'Music streaming', gb: 0.1, max: 12 }, { k: 'social', n: 'Social media', gb: 0.25, max: 8 }, { k: 'web', n: 'Browsing', gb: 0.1, max: 8 }, { k: 'chat', n: 'Messaging (text and voice notes)', gb: 0.03, max: 12 },
];
const init = { size: 5, unit: 'GB', h: { sd: 1, hd: 0, call: 0, music: 1, social: 1, web: 1, chat: 2 } as Record<string, number>, fsize: 500, funit: 'MB', speed: 8 };

export default function DataEstimator() {
  const [s, setS] = usePersist('d2d-data-v1', init);
  const r = useMemo(() => {
    const bundleGB = s.unit === 'GB' ? s.size : s.size / 1024;
    const per = ACT.map((a) => ({ ...a, d: (s.h[a.k] || 0) * a.gb })); const day = per.reduce((x, p) => x + p.d, 0);
    const days = day > 0 ? bundleGB / day : Infinity;
    const hdToSd = (s.h.hd || 0) * (2 - 0.7); const saveDays = day - hdToSd > 0 && hdToSd > 0 ? bundleGB / (day - hdToSd) - days : 0;
    const fMB = s.funit === 'GB' ? s.fsize * 1024 : s.funit === 'KB' ? s.fsize / 1024 : s.fsize; const secs = s.speed > 0 ? (fMB * 8) / s.speed : 0;
    const t = secs < 60 ? `${Math.ceil(secs)} seconds` : secs < 3600 ? `${Math.round(secs / 60)} minutes` : `${(secs / 3600).toFixed(1)} hours`;
    return { per, day, days, saveDays, t, bundleGB };
  }, [s]);
  const days = r.days === Infinity ? '—' : r.days >= 100 ? '100+' : r.days.toFixed(1);
  return (
    <div className="tl">
      <div className="tl__grid">
        <label className="tl__field"><span>Bundle size</span><input className="input" type="number" min={0} inputMode="decimal" value={s.size} onChange={(e) => setS({ ...s, size: Math.max(0, Number(e.target.value) || 0) })} /></label>
        <label className="tl__field"><span>Unit</span><select className="input" value={s.unit} onChange={(e) => setS({ ...s, unit: e.target.value })}><option>GB</option><option>MB</option></select></label>
      </div>
      <fieldset className="tl__fs"><legend>Hours per day</legend>
        {ACT.map((a) => <label className="tl__field tl__slide" key={a.k}><span>{a.n}: <b>{s.h[a.k] || 0} h</b></span><input type="range" min={0} max={a.max} step={0.5} value={s.h[a.k] || 0} onChange={(e) => setS({ ...s, h: { ...s.h, [a.k]: Number(e.target.value) } })} /></label>)}
      </fieldset>
      <div className="tl__out" aria-live="polite"><div className="stats"><div><span>Your bundle lasts about</span><b>{days} days</b></div><div><span>Daily use</span><b>{r.day >= 1 ? r.day.toFixed(2) + ' GB' : Math.round(r.day * 1024) + ' MB'}</b></div></div>
        <ul className="bars" aria-label="Where your data goes">{r.per.filter((p) => p.d > 0).map((p) => <li key={p.k}><span>{p.n}</span><i style={{ width: `${(p.d / r.day) * 100}%` }} /><b>{p.d.toFixed(2)} GB</b></li>)}</ul>
        {r.saveDays > 0.4 && <p className="tl__sub">Tip: switching HD video to standard quality would add about <b>{r.saveDays.toFixed(1)} days</b>.</p>}</div>
      <fieldset className="tl__fs"><legend>Download time</legend><div className="tl__grid">
        <label className="tl__field"><span>File size</span><input className="input" type="number" min={0} inputMode="decimal" value={s.fsize} onChange={(e) => setS({ ...s, fsize: Math.max(0, Number(e.target.value) || 0) })} /></label>
        <label className="tl__field"><span>Unit</span><select className="input" value={s.funit} onChange={(e) => setS({ ...s, funit: e.target.value })}><option>KB</option><option>MB</option><option>GB</option></select></label>
        <label className="tl__field"><span>Speed (Mbps)</span><input className="input" type="number" min={0.1} step={0.5} inputMode="decimal" value={s.speed} onChange={(e) => setS({ ...s, speed: Math.max(0.1, Number(e.target.value) || 0.1) })} /></label></div>
        <p className="tl__sub" aria-live="polite">Estimated download time: <b>{r.t}</b></p></fieldset>
      <ResultActions text={`My ${s.size}${s.unit} data bundle should last about ${days} days at ${r.day.toFixed(2)} GB a day. Checked on day2day.fun`} title="My data plan" />
    </div>
  );
}
