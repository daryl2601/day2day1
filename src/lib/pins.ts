import { useEffect, useState } from 'react';
const KEY = 'd2d-pins';
const read = (): string[] => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []; } catch { return []; } };
/** Starred tools, kept in the browser so they return at the top of the home page. */
export function usePins() {
  const [pins, set] = useState<string[]>([]);
  useEffect(() => { set(read()); const on = () => set(read()); window.addEventListener('d2d:pins', on); window.addEventListener('storage', on); return () => { window.removeEventListener('d2d:pins', on); window.removeEventListener('storage', on); }; }, []);
  const toggle = (slug: string) => { const cur = read(); const next = cur.includes(slug) ? cur.filter((x) => x !== slug) : [slug, ...cur].slice(0, 12); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {} set(next); window.dispatchEvent(new Event('d2d:pins')); };
  return { pins, toggle };
}
