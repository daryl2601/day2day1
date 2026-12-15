import { useEffect, useRef, useState } from 'react';
import { usePersist, today } from '../../lib/persist';

type Mode = 'focus' | 'short' | 'long';
const LEN: Record<Mode, number> = { focus: 25, short: 5, long: 15 };
const LABEL: Record<Mode, string> = { focus: 'Focus', short: 'Short break', long: 'Long break' };
type Snd = 'off' | 'rain' | 'cafe' | 'lofi';

/** Generates calm ambient sound live with the Web Audio API. Nothing is downloaded. */
function makeAmbient(kind: Exclude<Snd, 'off'>, vol: number) {
  const AC = window.AudioContext || (window as any).webkitAudioContext; const ctx: AudioContext = new AC();
  const master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination);
  const noise = (type: 'white' | 'brown') => {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (type === 'white') d[i] = w; else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } }
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; return s;
  };
  const stops: (() => void)[] = [];
  if (kind === 'rain') {
    const n = noise('white'), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 900; lp.type = 'lowpass'; lp.frequency.value = 7000;
    const g = ctx.createGain(); g.gain.value = 0.35; n.connect(hp).connect(lp).connect(g).connect(master); n.start(); stops.push(() => n.stop());
  } else if (kind === 'cafe') {
    const n = noise('brown'), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    const g = ctx.createGain(); g.gain.value = 0.9; n.connect(lp).connect(g).connect(master); n.start(); stops.push(() => n.stop());
    const id = setInterval(() => { // soft cup clinks and murmurs
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = 1500 + Math.random() * 1200;
      og.gain.setValueAtTime(0.0001, ctx.currentTime); og.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
      o.connect(og).connect(master); o.start(); o.stop(ctx.currentTime + 0.4);
    }, 3800 + Math.random() * 2500); stops.push(() => clearInterval(id));
  } else {
    const chords = [[220, 277.2, 329.6, 415.3], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 370], [164.8, 207.7, 246.9, 311.1]];
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.connect(master);
    let i = 0; const play = () => { const t = ctx.currentTime;
      chords[i++ % chords.length].forEach((f) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = Math.random() * 10 - 5;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 1.2); g.gain.linearRampToValueAtTime(0.0001, t + 4.2); o.connect(g).connect(lp); o.start(t); o.stop(t + 4.4); }); };
    play(); const id = setInterval(play, 4000); stops.push(() => clearInterval(id));
    const n = noise('white'), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4000; const cg = ctx.createGain(); cg.gain.value = 0.015; n.connect(hp).connect(cg).connect(master); n.start(); stops.push(() => n.stop());
  }
  return { setVol: (v: number) => (master.gain.value = v), stop: () => { stops.forEach((s) => { try { s(); } catch {} }); ctx.close().catch(() => {}); }, ctx };
}

export default function Pomodoro() {
  const [mode, setMode] = useState<Mode>('focus');
  const [mins, setMins] = useState<Record<Mode, number>>(LEN);
  const [left, setLeft] = useState(LEN.focus * 60);
  const [run, setRun] = useState(false);
  const [snd, setSnd] = useState<Snd>('off');
  const [vol, setVol] = useState(0.5);
  const [done, setDone] = usePersist<{ day: string; n: number }>('d2d-pomo-v1', { day: today(), n: 0 });
  const [announce, setAnnounce] = useState('');
  const endAt = useRef(0); const amb = useRef<ReturnType<typeof makeAmbient> | null>(null);
  const total = mins[mode] * 60;

  useEffect(() => { if (!run) setLeft(mins[mode] * 60); }, [mode, mins, run]);
  useEffect(() => {
    if (!run) return;
    endAt.current = Date.now() + left * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((endAt.current - Date.now()) / 1000)); setLeft(l);
      if (l === 0) {
        clearInterval(t); setRun(false);
        if (mode === 'focus') setDone((d) => (d.day === today() ? { day: d.day, n: d.n + 1 } : { day: today(), n: 1 }));
        setAnnounce(mode === 'focus' ? 'Focus session complete. Time for a break.' : 'Break over. Ready to focus?');
        try { const AC = window.AudioContext || (window as any).webkitAudioContext; const c = new AC(); [660, 880].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.2, c.currentTime + i * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.25 + 0.5); o.connect(g).connect(c.destination); o.start(c.currentTime + i * 0.25); o.stop(c.currentTime + i * 0.25 + 0.55); }); } catch {}
        if (mode === 'focus') setMode(((done.day === today() ? done.n + 1 : 1) % 4 === 0) ? 'long' : 'short'); else setMode('focus');
      }
    }, 250);
    return () => clearInterval(t);
  }, [run]); // eslint-disable-line
  useEffect(() => { const m = String(Math.floor(left / 60)).padStart(2, '0'), s = String(left % 60).padStart(2, '0'); document.title = run ? `${m}:${s} · ${LABEL[mode]} · day2day` : document.title.replace(/^\d\d:\d\d · [^·]+· /, ''); }, [left, run, mode]);
  useEffect(() => { amb.current?.stop(); amb.current = null; if (snd !== 'off') { try { amb.current = makeAmbient(snd, vol); } catch {} } return () => { amb.current?.stop(); }; }, [snd]); // eslint-disable-line
  useEffect(() => { amb.current?.setVol(vol); }, [vol]);

  const R = 92, C = 2 * Math.PI * R, pct = total ? 1 - left / total : 0;
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  const n = done.day === today() ? done.n : 0;
  return (
    <div className="tl tl--timer">
      <div className="seg" role="tablist" aria-label="Timer mode">
        {(Object.keys(LEN) as Mode[]).map((m) => <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? 'is-on' : ''} onClick={() => { setRun(false); setMode(m); }}>{LABEL[m]}</button>)}
      </div>
      <div className="pring">
        <svg viewBox="0 0 220 220" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe6b0" /><stop offset=".5" stopColor="#ff8fb3" /><stop offset="1" stopColor="#9d7bff" /></linearGradient></defs>
          <circle cx="110" cy="110" r={R} className="pring__bg" /><circle cx="110" cy="110" r={R} className="pring__fg" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 110 110)" /></svg>
        <div className="pring__t" role="timer" aria-label={`${LABEL[mode]} ${mm} minutes ${ss} seconds`}><b>{mm}:{ss}</b><span>{LABEL[mode]}</span></div>
      </div>
      <div className="tl__actions tl__actions--c">
        <button className="btn" onClick={() => setRun((r) => !r)}>{run ? 'Pause' : left === total ? 'Start' : 'Resume'}</button>
        <button className="btn btn--ghost" onClick={() => { setRun(false); setLeft(total); }}>Reset</button>
      </div>
      <fieldset className="tl__fs"><legend>Length (minutes)</legend>
        <div className="tl__row">
          {(Object.keys(LEN) as Mode[]).map((m) => <label key={m} className="tl__field tl__field--s"><span>{LABEL[m]}</span><input className="input" type="number" min={1} max={120} value={mins[m]} onChange={(e) => setMins({ ...mins, [m]: Math.min(120, Math.max(1, Number(e.target.value) || 1)) })} /></label>)}
        </div>
      </fieldset>
      <fieldset className="tl__fs"><legend>Ambient sound</legend>
        <div className="seg" role="radiogroup" aria-label="Ambient sound">
          {(['off', 'rain', 'cafe', 'lofi'] as Snd[]).map((s) => <button key={s} role="radio" aria-checked={snd === s} className={snd === s ? 'is-on' : ''} onClick={() => setSnd(s)}>{{ off: 'Off', rain: '🌧 Rain', cafe: '☕ Café', lofi: '🎹 Lo-fi' }[s]}</button>)}
        </div>
        <label className="tl__field"><span>Volume</span><input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} aria-label="Volume" /></label>
      </fieldset>
      <p className="tl__stat"><b>{n}</b> focus session{n === 1 ? '' : 's'} completed today</p>
      <p className="sr" role="status" aria-live="assertive">{announce}</p>
    </div>
  );
}
