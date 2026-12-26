// Real occasions only. Moving dates (Eid, Ramadan, Easter) are listed for the next few years.
export type Theme = 'christmas' | 'newyear' | 'eid' | 'ramadan' | 'easter' | 'love' | 'nigeria' | 'workers' | 'children';
export interface Occasion { id: string; theme: Theme; title: string; line: string; share: string; }

const O: Record<string, Occasion> = {
  christmas: { id: 'christmas', theme: 'christmas', title: 'Merry Christmas', line: 'Wishing you warmth, good food and people who make you laugh. Take a slow, kind day.', share: 'Merry Christmas! 🎄 Wishing you warmth, good food and people who make you laugh.' },
  nye: { id: 'nye', theme: 'newyear', title: 'Almost a new year', line: 'You made it through another year. Name one thing you are proud of before it ends.', share: 'Almost a new year! ✨ Name one thing you are proud of from this year.' },
  newyear: { id: 'newyear', theme: 'newyear', title: 'Happy New Year', line: 'A fresh page. Pick one small habit and start it today, not on Monday.', share: 'Happy New Year! ✨ One small habit, started today.' },
  love: { id: 'love', theme: 'love', title: 'Happy Valentine’s Day', line: 'For partners, friends and family. Tell one person today what they mean to you.', share: 'Happy Valentine’s Day! 💛 Tell someone what they mean to you today.' },
  workers: { id: 'workers', theme: 'workers', title: 'Happy Workers’ Day', line: 'To everyone who works, studies, hustles or builds. Rest counts as work too.', share: 'Happy Workers’ Day! 💪 Rest counts as work too.' },
  children: { id: 'children', theme: 'children', title: 'Happy Children’s Day', line: 'Remember the child in you. Do one playful thing today.', share: 'Happy Children’s Day! 🎈 Do one playful thing today.' },
  democracy: { id: 'democracy', theme: 'nigeria', title: 'Happy Democracy Day', line: 'Nigeria, our home. A good day to be kind, informed and hopeful.', share: 'Happy Democracy Day, Nigeria! 🇳🇬' },
  independence: { id: 'independence', theme: 'nigeria', title: 'Happy Independence Day', line: 'Happy Independence Day, Nigeria. Proud of the people who keep going every single day.', share: 'Happy Independence Day, Nigeria! 🇳🇬' },
  eidfitr: { id: 'eidfitr', theme: 'eid', title: 'Eid Mubarak', line: 'Wishing you and your loved ones joy, peace and a table full of good things.', share: 'Eid Mubarak! 🌙 Wishing you joy, peace and a table full of good things.' },
  eidadha: { id: 'eidadha', theme: 'eid', title: 'Eid al-Adha Mubarak', line: 'May your day be full of generosity, family and gratitude.', share: 'Eid al-Adha Mubarak! 🌙 Generosity, family and gratitude to you.' },
  ramadan: { id: 'ramadan', theme: 'ramadan', title: 'Ramadan Mubarak', line: 'Wishing you a calm, blessed month. Plan your day around your energy, not against it.', share: 'Ramadan Mubarak! 🌙 Wishing you a calm, blessed month.' },
  easter: { id: 'easter', theme: 'easter', title: 'Happy Easter', line: 'Wishing you hope, renewal and time with the people you love.', share: 'Happy Easter! 🌷 Wishing you hope, renewal and time with the people you love.' },
};

// [year, month(1-12), day, id, days shown (inclusive)]
const MOVING: [number, number, number, string, number][] = [
  [2026, 2, 18, 'ramadan', 3], [2026, 3, 20, 'eidfitr', 2], [2026, 4, 5, 'easter', 3], [2026, 5, 27, 'eidadha', 2],
  [2027, 2, 8, 'ramadan', 3], [2027, 3, 9, 'eidfitr', 2], [2027, 3, 28, 'easter', 3], [2027, 5, 16, 'eidadha', 2],
  [2028, 1, 28, 'ramadan', 3], [2028, 2, 26, 'eidfitr', 2], [2028, 4, 16, 'easter', 3], [2028, 5, 5, 'eidadha', 2],
];

/** The occasion for the given local date, or null. */
export function occasionFor(d = new Date()): Occasion | null {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  for (const [yy, mm, dd, id, span] of MOVING) {
    const start = new Date(yy, mm - 1, dd).getTime(), t = new Date(y, m - 1, day).getTime();
    if (t >= start && t < start + span * 864e5) return O[id];
  }
  if (m === 12 && day >= 24 && day <= 25) return O.christmas;
  if (m === 12 && day === 31) return O.nye;
  if (m === 1 && day <= 2) return O.newyear;
  if (m === 2 && day === 14) return O.love;
  if (m === 5 && day === 1) return O.workers;
  if (m === 5 && day === 27) return O.children;
  if (m === 6 && day === 12) return O.democracy;
  if (m === 10 && day === 1) return O.independence;
  return null;
}
export const occasionById = (id: string) => O[id] ?? null;
