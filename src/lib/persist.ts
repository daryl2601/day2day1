import { useCallback, useEffect, useRef, useState } from 'react';

/** Where the app keeps what a person logs. Local first, so it works offline; the sync module mirrors these keys to their account. */
export const SYNC_KEYS = ['d2d-habits-v2', 'd2d-todos-v1', 'd2d-money-v2', 'd2d-mood-v2'] as const;

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const dayDiff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

/**
 * useState that remembers. In demo mode (the landing page) nothing is read or written, so
 * visitors play with sample data and never mix it into a real account.
 */
export function usePersist<T>(key: string, initial: T, demo = false): [T, (u: T | ((p: T) => T)) => void] {
  const [v, setV] = useState<T>(initial);
  const ref = useRef<T>(initial);

  const load = useCallback(() => {
    if (demo) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw) { const p = JSON.parse(raw) as T; ref.current = p; setV(p); }
    } catch { /* storage can be blocked; the app still works for this visit */ }
  }, [key, demo]);

  useEffect(() => {
    load();
    window.addEventListener('d2d:synced', load); // a newer copy arrived from the cloud
    return () => window.removeEventListener('d2d:synced', load);
  }, [load]);

  const set = useCallback((u: T | ((p: T) => T)) => {
    const next = typeof u === 'function' ? (u as (p: T) => T)(ref.current) : u;
    ref.current = next;
    setV(next);
    if (!demo) { try { localStorage.setItem(key, JSON.stringify(next)); } catch {} }
  }, [key, demo]);

  return [v, set];
}
