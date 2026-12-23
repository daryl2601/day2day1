export const ACCENTS = [
  { id: 'amber', label: 'Amber', hex: '#ffc27a' }, { id: 'coral', label: 'Coral', hex: '#ff9a8a' }, { id: 'mint', label: 'Mint', hex: '#7dffb2' },
  { id: 'sky', label: 'Sky', hex: '#8ec8ff' }, { id: 'lilac', label: 'Lilac', hex: '#c9a8ff' }, { id: 'lemon', label: 'Lemon', hex: '#f2ff7a' },
] as const;
export const AVATARS = ['#ff7a5c', '#f2b134', '#2fbf8a', '#3b82f6', '#8b5cf6', '#e94f9a', '#14b8c4', '#64748b'];
export const INTERESTS = ['Habits', 'Focus', 'Money', 'Cooking', 'Messages', 'Job hunting', 'Study', 'Small business', 'Kindness', 'Games'];
export type Prefs = { name: string; tagline: string; city: string; avatar: string; accent: string; interests: string[] };
export const DEFAULTS: Prefs = { name: '', tagline: '', city: '', avatar: AVATARS[0], accent: 'amber', interests: [] };
const KEY = 'd2d-prefs-v1';
export const readPrefs = (): Prefs => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEFAULTS; } };
export const writePrefs = (p: Prefs) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ } applyPrefs(p); };
export const applyPrefs = (p: Partial<Prefs>) => {
  const a = ACCENTS.find((x) => x.id === p.accent); if (a) document.documentElement.style.setProperty('--accent', a.hex);
};
