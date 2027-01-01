import type { ReactNode } from 'react';

/** One consistent outline icon set (24px grid, currentColor). Replaces emoji for interface art. */
const P: Record<string, ReactNode> = {
  sprout: <><path d="M12 21v-8" /><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z" /><path d="M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z" /></>,
  timer: <><circle cx="12" cy="13" r="7.5" /><path d="M12 9v4l2.5 2M9.5 3h5" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></>,
  note: <><path d="M5 4h11l3 3v13H5z" /><path d="M8 11h8M8 15h5" /></>,
  cloudsun: <><circle cx="8.5" cy="8.5" r="3" /><path d="M8.5 2.5v1.5M2.5 8.5H4M4.3 4.3l1 1M12.7 4.3l-1 1" /><path d="M9 20h8.5a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8.300 14 3 3 0 0 0 9 20z" /></>,
  users: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.200 6 5.500" /><path d="M16 5.200a3 3 0 0 1 0 5.600M18 14.800c1.800.7 3 2.300 3 4.700" /></>,
  wifioff: <><path d="M3 3l18 18" /><path d="M5 9.500a11 11 0 0 1 4-2.300M16.500 8a11 11 0 0 1 2.500 1.500M8.500 13a6.500 6.500 0 0 1 2.200-1.300M14.500 12.200A6.500 6.500 0 0 1 15.500 13" /><circle cx="12" cy="17.500" r="1" /></>,
  droplet: <path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z" />,
  activity: <path d="M3 12h4l2.500-7 5 14 2.500-7h4" />,
  book: <><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19a2 2 0 0 1 2-2h13" /></>,
  phone: <path d="M6 3h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z" />,
  coffee: <><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M17 10h1.500a2.500 2.500 0 0 1 0 5H17M8 3v2M12 3v2" /></>,
  tree: <><path d="M12 21v-5" /><path d="M12 3l5 7h-3l4 6H6l4-6H7z" /></>,
  pill: <><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)" /><path d="M9.500 9.500l5 5" /></>,
  cart: <><circle cx="9" cy="20" r="1.300" /><circle cx="17" cy="20" r="1.300" /><path d="M3 4h2.500l2 11h10l2-8H7" /></>,
  dumbbell: <><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" /></>,
  card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 15h3" /></>,
  target: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r=".8" /></>,
  basket: <><path d="M4 9h16l-1.500 10h-13z" /><path d="M8 9l3-5M16 9l-3-5" /></>,
  moon: <path d="M20 14.500A8 8 0 1 1 9.500 4 6.500 6.500 0 0 0 20 14.500z" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  utensils: <><path d="M6 3v7a2 2 0 0 0 4 0V3M8 10v11M17 3c-2 2-3 5-3 8h3v10" /></>,
  pin: <><path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21z" /><circle cx="12" cy="10" r="2.300" /></>,
  cloud: <path d="M7 19h10.500a4 4 0 0 0 .5-8 6 6 0 0 0-11.500 1.500A3.300 3.300 0 0 0 7 19z" />,
  clock: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800" /></>,
  sunbehind: <><circle cx="9" cy="9" r="3" /><path d="M9 3v1.500M3 9h1.500M4.800 4.800l1 1M13.200 4.800l-1 1" /><path d="M9.500 20H17a3.500 3.500 0 0 0 .4-7A5 5 0 0 0 9 14.500 2.800 2.800 0 0 0 9.500 20z" /></>,
  rain: <><path d="M7 15h10.500a3.500 3.500 0 0 0 .4-7A5 5 0 0 0 8.300 9 3 3 0 0 0 7 15z" /><path d="M8 18l-1 2.500M12 18l-1 2.500M16 18l-1 2.500" /></>,
  snow: <><path d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9" /></>,
  storm: <><path d="M7 14h10.500a3.500 3.500 0 0 0 .4-7A5 5 0 0 0 8.300 8 3 3 0 0 0 7 14z" /><path d="M12.500 14l-2 4h3l-2 4" /></>,
  fog: <><path d="M4 9h16M6 13h12M4 17h16" /></>,
  bolt: <path d="M13 2L5 14h6l-1 8 8-12h-6z" />,
  sunrise: <><path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 7V3.500M5.500 10.500L4 9M18.500 10.500L20 9" /></>,
  sunset: <><path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 3v4M9.500 5.500L12 8l2.500-2.500" /></>,
  scarf: <><path d="M6 8a6 6 0 0 1 12 0v3H6z" /><path d="M9 11v9l3-1.500 3 1.500v-9" /></>,
  lotion: <><rect x="8" y="9" width="8" height="12" rx="2" /><path d="M10 9V6h4v3M12 3v3" /></>,
  breath: <><path d="M3 9h10a2.500 2.500 0 1 0-2.500-2.500M3 13h14a2.500 2.500 0 1 1-2.500 2.500M3 17h7" /></>,
  star: <path d="M12 3l2.800 5.700 6.200.9-4.500 4.400 1 6.200L12 17.200 6.500 20.200l1-6.200L3 9.600l6.200-.9z" />,
  search: <><circle cx="11" cy="11" r="6.500" /><path d="M20 20l-4.500-4.500" /></>,
  spark: <path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM19 16l.7 1.800L21.500 18.500l-1.800.7L19 21l-.7-1.800L16.500 18.500l1.800-.7z" />,
  check: <path d="M5 12.500l4.500 4.500L19 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  download: <><path d="M12 4v11M7.500 11L12 15.500 16.500 11" /><path d="M5 20h14" /></>,
  share: <><circle cx="6" cy="12" r="2.500" /><circle cx="18" cy="6" r="2.500" /><circle cx="18" cy="18" r="2.500" /><path d="M8.200 10.800l7.600-3.600M8.200 13.200l7.600 3.600" /></>,
  bell: <><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15z" /><path d="M10 21h4" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18c1.300 0 2-.900 2-1.800 0-1.400-1.200-1.700-1.200-3 0-1 .800-1.700 1.800-1.700H17a4 4 0 0 0 4-4A8.500 8.500 0 0 0 12 3z" /><circle cx="7.500" cy="11" r="1" /><circle cx="10.500" cy="7.500" r="1" /><circle cx="15" cy="7.500" r="1" /></>,
  home: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  leaf: <><path d="M5 19c0-8 4-14 15-15 0 9-5 15-13 15" /><path d="M5 19l8-8" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  image: <><rect x="3.500" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.500" /><path d="M4 17l5-4.500 4 3.500 3-2.500 4.500 4" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

/** Emoji that used to stand in for icons, mapped to the set above. Anything unknown is shown as it was. */
const EMOJI: Record<string, string> = {
  '🌱': 'sprout', '⏱️': 'timer', '🧾': 'receipt', '🗒️': 'note', '🌦️': 'cloudsun', '🤝': 'users', '📴': 'wifioff', '💧': 'droplet', '👟': 'activity', '📖': 'book', '📞': 'phone',
  '☕': 'coffee', '🌳': 'tree', '💊': 'pill', '🛒': 'cart', '🏋️': 'dumbbell', '📚': 'book', '🏧': 'card', '🎯': 'target', '🧺': 'basket', '🌙': 'moon', '💬': 'chat', '🍽️': 'utensils',
  '📍': 'pin', '☁️': 'cloud', '⏰': 'clock', '☀️': 'sun', '🌤️': 'sunbehind', '🌧️': 'rain', '☔': 'rain', '🌨️': 'snow', '⛈️': 'storm', '🌫️': 'fog', '⚡': 'bolt', '🌅': 'sunrise', '🌇': 'sunset',
  '🧣': 'scarf', '🧴': 'lotion', '😮‍💨': 'breath', '✦': 'spark', '✨': 'spark', '★': 'star', '✓': 'check', '✕': 'x',
};
export const hasGlyph = (e: string) => !!EMOJI[e];

export default function Icon({ name, size = 20, className = '', title }: { name: string; size?: number; className?: string; title?: string }) {
  const body = P[name] ?? P.spark;
  return (
    <svg className={`ico ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {body}
    </svg>
  );
}
/** Drop in where an emoji string was rendered. Known emoji become icons; other text (like mood faces) is kept. */
export function Glyph({ e, size = 20 }: { e: string; size?: number }) {
  const n = EMOJI[e]; return n ? <Icon name={n} size={size} /> : <>{e}</>;
}
