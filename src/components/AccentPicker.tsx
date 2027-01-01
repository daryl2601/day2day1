import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

export const ACCENTS = [
  { id: 'amber', label: 'Amber', dark: '#ffc27a', light: '#a84a06' }, { id: 'coral', label: 'Coral', dark: '#ff9a8a', light: '#b3392b' },
  { id: 'mint', label: 'Mint', dark: '#7dffb2', light: '#0a7a43' }, { id: 'sky', label: 'Sky', dark: '#8ec8ff', light: '#1d5fa8' },
  { id: 'lilac', label: 'Lilac', dark: '#c9a8ff', light: '#6a3dbf' }, { id: 'lemon', label: 'Lemon', dark: '#f2ff7a', light: '#666a00' },
] as const;
const KEY = 'd2d-prefs-v1';
export const applyAccent = (id: string) => { const a = ACCENTS.find((x) => x.id === id); if (!a) return; const r = document.documentElement.style; r.setProperty('--accent', a.dark); r.setProperty('--accent-light', a.light); };

/** A quick accent colour choice in the top bar. Signed-in people also keep it in their profile. */
export default function AccentPicker() {
  const [open, setOpen] = useState(false); const [cur, setCur] = useState('amber'); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { try { setCur(JSON.parse(localStorage.getItem(KEY) || '{}').accent || 'amber'); } catch { /* default */ } }, []);
  useEffect(() => {
    if (!open) return; const off = (e: MouseEvent | KeyboardEvent) => { if ((e as KeyboardEvent).key === 'Escape' || (e as MouseEvent).target && !box.current?.contains((e as MouseEvent).target as Node)) setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', off); return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', off); };
  }, [open]);
  const pick = (id: string) => { setCur(id); applyAccent(id); try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify({ ...p, accent: id })); } catch { /* storage blocked */ } setOpen(false); };
  return (
    <div className="acc" ref={box}>
      <button type="button" className="theme-sw" aria-label="Choose accent colour" aria-expanded={open} title="Accent colour" onClick={() => setOpen((o) => !o)}><Icon name="palette" size={17} /></button>
      {open && <div className="acc__pop glass" role="group" aria-label="Accent colour">{ACCENTS.map((a) => <button key={a.id} type="button" className="swatch" style={{ background: a.dark }} aria-label={a.label} aria-pressed={cur === a.id} onClick={() => pick(a.id)} />)}</div>}
    </div>
  );
}
