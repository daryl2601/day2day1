import { useEffect, useState } from 'react';

type Theme = 'dark' | 'light';
const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

/** Switches between the dark and light look. The choice is remembered on this device. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => { setTheme(read()); }, []);
  const flip = () => {
    const next: Theme = read() === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { root.classList.add('theme-fade'); setTimeout(() => root.classList.remove('theme-fade'), 400); }
    root.dataset.theme = next;
    try { localStorage.setItem('d2d-theme', next); } catch { /* storage blocked: the choice lasts for this visit */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f4f2fa' : '#07050f');
    setTheme(next);
  };
  return (
    <button type="button" className="theme-sw" onClick={flip} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" /></svg>
    </button>
  );
}
