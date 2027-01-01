import { useEffect, useState } from 'react';
const KEY = 'd2d-recent';
const read = (): string[] => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []; } catch { return []; } };
/** Remember that a tool was used. Only the tool name is stored, on this device. */
export function recordRecent(slug: string) {
  try { localStorage.setItem(KEY, JSON.stringify([slug, ...read().filter((x) => x !== slug)].slice(0, 8))); window.dispatchEvent(new Event('d2d:recent')); } catch { /* storage blocked */ }
}
export function useRecent() {
  const [list, set] = useState<string[] | null>(null);
  useEffect(() => { set(read()); const on = () => set(read()); window.addEventListener('d2d:recent', on); window.addEventListener('storage', on); return () => { window.removeEventListener('d2d:recent', on); window.removeEventListener('storage', on); }; }, []);
  return list;
}
