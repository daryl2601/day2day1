import { useEffect, useRef, useState } from 'react';
import type { Intent } from '../lib/intent';

const MODES = [
  { id: 'focus', label: 'Focus', mins: 25 },
  { id: 'short', label: 'Short break', mins: 5 },
  { id: 'long', label: 'Long break', mins: 15 },
] as const;

const R = 104;
const C = 2 * Math.PI * R;

export default function Focus() {
  const [mode, setMode] = useState<(typeof MODES)[number]>(MODES[0]);
  const total = mode.mins * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  const autostart = useRef(false);

  useEffect(() => {
    setLeft(mode.mins * 60);
    setRunning(autostart.current);
    autostart.current = false;
  }, [mode]);

  // Smart Add in the hero can start a block of any length.
  useEffect(() => {
    const on = (e: Event) => {
      const i = (e as CustomEvent<Intent>).detail;
      if (i.kind !== 'focus') return;
      autostart.current = true;
      setMode({ id: 'focus', label: 'Focus', mins: i.minutes } as (typeof MODES)[number]);
    };
    window.addEventListener('d2d:intent', on);
    return () => window.removeEventListener('d2d:intent', on);
  }, []);

  // Wall-clock based so it stays accurate in background tabs.
  useEffect(() => {
    if (!running) return;
    endAt.current = Date.now() + left * 1000;
    const id = setInterval(() => {
      const remain = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(remain);
      if (remain === 0) {
        setRunning(false);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(200);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const progress = 1 - left / total;

  useEffect(() => {
    document.title = running ? `${mm}:${ss} · day2day` : 'day2day — a whole day, in your pocket';
  }, [running, mm, ss]);

  return (
    <div className="glass widget spot" data-tilt>
      <div className="widget__head"><b>Focus</b><span>{running ? 'in the zone' : left === 0 ? 'done!' : 'ready'}</span></div>
      <div className="focus">
        <div className="seg" role="group" aria-label="Timer mode">
          {MODES.map((m) => (
            <button key={m.id} aria-pressed={m.id === mode.id} onClick={() => setMode(m)}>{m.label}</button>
          ))}
        </div>
        <div className="focus__dial">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle className="bg" cx="120" cy="120" r={R} />
            <circle className="fg" cx="120" cy="120" r={R} strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
          </svg>
          <div className="focus__time" role="timer" aria-live="off">
            <b>{mm}:{ss}</b>
            <small>{mode.label}</small>
          </div>
        </div>
        <div className="focus__row">
          <button className="btn" onClick={() => (left === 0 ? setLeft(total) : setRunning((r) => !r))}>
            {left === 0 ? 'Again' : running ? 'Pause' : left < total ? 'Resume' : 'Start'}
          </button>
          <button className="btn btn--ghost" onClick={() => { setRunning(false); setLeft(total); }}>Reset</button>
        </div>
      </div>
    </div>
  );
}
