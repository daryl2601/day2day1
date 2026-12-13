const OPEN = ['Ho ho ho', 'Merry Christmas', 'Warm winter wishes', 'Season’s greetings'];
const MID = [
  'I heard your wish, and I’ve tucked it safely into my list.',
  'Your wish reached the North Pole, bells and all.',
  'I read your wish twice, and it made the reindeer smile.',
];
const END = [
  'Take one small step toward it today and the year will do the rest.',
  'Be gentle with yourself, keep showing up, and let good things find you.',
  'May the coming year be kinder, brighter and full of small wins.',
];
const pick = <T,>(a: T[], n: number) => a[n % a.length];

/** Offline fallback: a personal message that never promises gifts or outcomes. */
export function localSanta(name: string, wish: string): string {
  const n = (name.trim() || 'friend').slice(0, 24);
  const seed = [...(n + wish)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const w = wish.trim().replace(/[.!?]+$/, '').slice(0, 120);
  return `${pick(OPEN, seed)}, ${n}! You wished for “${w}”. ${pick(MID, seed + 1)} ${pick(END, seed + 2)} With love, Father Christmas 🎅`;
}
