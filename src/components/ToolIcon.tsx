import { useEffect, useRef, type ReactNode } from 'react';
import { LOTTIE_FILE } from '../lib/lottie';

const W = '#ffffff', S = '#ffe7a3', D = 'rgb(20 12 40 / .55)';
const HUE: Record<string, string> = {
  'habit-tracker': '#2fbf8a', 'pomodoro-timer': '#ff6b57', 'invoice-generator': '#3b82f6', 'whatsapp-link-generator': '#22b573', 'daily-word-game': '#8b5cf6',
  'daily-trivia': '#e94f9a', 'spin-the-wheel': '#f2a21e', 'savings-goal-calculator': '#14b8c4', 'split-bill-calculator': '#ef7d3c', 'data-usage-estimator': '#4f7cff',
  'say-it-right': '#d9578f', 'cv-line-booster': '#6366f1', 'whats-for-dinner': '#f0603a', 'market-list-budget': '#18a97a', 'house-chore-rota': '#38a3d8',
  'kind-act-of-the-day': '#f0507a', 'kind-note-card': '#c05ad6', 'gratitude-jar': '#e8a21a', 'image-to-pdf': '#e5484d', 'image-compressor': '#0ea5a4',
  'qr-code-generator': '#475569', 'word-counter': '#7c5cff',
};
const L = { fill: 'none', stroke: W, strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Hand-drawn, gently animated badge for every tool. Pure SVG, no script needed. */
const ART: Record<string, ReactNode> = {
  'habit-tracker': <g {...L}>{[0, 1, 2].map((i) => <g key={i}><circle cx="20" cy={19 + i * 13} r="4.2" /><path className="ti-draw" style={{ animationDelay: `${i * 0.5}s` }} d={`M18 ${19 + i * 13}l1.6 1.6 3-3.2`} stroke={S} /><path d={`M29 ${19 + i * 13}h15`} opacity=".7" /></g>)}</g>,
  'pomodoro-timer': <g><circle cx="32" cy="35" r="15" {...L} /><path d="M29 15h6" {...L} /><path className="ti-spin" d="M32 35V25" {...L} stroke={S} /><circle cx="32" cy="35" r="2" fill={W} /></g>,
  'invoice-generator': <g><path d="M20 14h20l6 6v30H20z" fill={W} opacity=".95" /><path d="M40 14v6h6" fill="none" stroke="#9db8f5" strokeWidth="2.4" /><path d="M25 27h16M25 33h16M25 39h9" stroke="#3b82f6" strokeWidth="2.6" strokeLinecap="round" opacity=".6" /><g className="ti-pulse"><circle cx="42" cy="43" r="7" fill={S} /><text x="42" y="46.6" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7a4b00">₦</text></g></g>,
  'whatsapp-link-generator': <g><path d="M15 19a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5H29l-9 8v-8a5 5 0 0 1-5-5z" fill={W} /><g stroke="#22b573" strokeWidth="3" strokeLinecap="round" fill="none"><path d="M27 29a4 4 0 0 1 0-5.6l1.6-1.6a4 4 0 0 1 5.6 0" /><path d="M37 24a4 4 0 0 1 0 5.6l-1.6 1.6a4 4 0 0 1-5.6 0" /></g></g>,
  'daily-word-game': <g>{['W', 'O', 'R'].map((c, i) => <g key={c} className="ti-flip" style={{ animationDelay: `${i * 0.35}s` }}><rect x={13 + i * 14} y="22" width="12" height="18" rx="3" fill={i === 1 ? S : W} /><text x={19 + i * 14} y="35" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4c2bb8">{c}</text></g>)}<path d="M13 46h38" stroke={W} strokeWidth="3" strokeLinecap="round" opacity=".6" /></g>,
  'daily-trivia': <g><path d="M32 13a14 14 0 0 0-7 26v6l7-5a14 14 0 0 0 0-27z" fill={W} /><g className="ti-bob"><path d="M28 26a4.2 4.2 0 1 1 6.4 3.6c-1.4.9-2.4 1.6-2.4 3" stroke="#e94f9a" strokeWidth="3.2" strokeLinecap="round" fill="none" /><circle cx="32" cy="37.6" r="1.9" fill="#e94f9a" /></g></g>,
  'spin-the-wheel': <g><g className="ti-spin-slow">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M32 34L32 15A19 19 0 0 1 48.5 24.5z" transform={`rotate(${i * 60} 32 34)`} fill={i % 2 ? W : S} stroke="#c47a00" strokeWidth="1" />)}<circle cx="32" cy="34" r="4" fill="#c47a00" /></g><path d="M32 12l-3.6 7h7.2z" fill="#ff4f6d" stroke={W} strokeWidth="1.5" /></g>,
  'savings-goal-calculator': <g><circle cx="32" cy="34" r="17" {...L} /><circle cx="32" cy="34" r="10" {...L} opacity=".8" /><circle cx="32" cy="34" r="3.5" fill={S} className="ti-pulse" /><path d="M32 34L47 14" stroke={S} strokeWidth="3" strokeLinecap="round" /><path d="M44 13l4-1-1 4" stroke={S} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>,
  'split-bill-calculator': <g><g className="ti-split-l"><path d="M32 14H21a3 3 0 0 0-3 3v31l4-2.5 4 2.5 3-2z" fill={W} /></g><g className="ti-split-r"><path d="M32 14h11a3 3 0 0 1 3 3v31l-4-2.5-4 2.5-3-2z" fill={S} /></g><path d="M23 24h5M36 24h6M23 30h5M36 30h6" stroke="#ef7d3c" strokeWidth="2.4" strokeLinecap="round" /></g>,
  'data-usage-estimator': <g fill={W}>{[0, 1, 2, 3].map((i) => <rect key={i} className="ti-bar" style={{ animationDelay: `${i * 0.18}s` }} x={16 + i * 9.5} y={42 - i * 7.5} width="6.5" height={8 + i * 7.5} rx="2" fill={i === 3 ? S : W} />)}</g>,
  'say-it-right': <g><path d="M13 18a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H29l-8 7v-7h-3a5 5 0 0 1-5-5z" fill={W} /><g stroke="#d9578f" strokeWidth="3" strokeLinecap="round"><path className="ti-type" d="M20 21h20" /><path className="ti-type" style={{ animationDelay: '.6s' }} d="M20 28h12" /></g><path d="M44 47l9-9 3 3-9 9-4 1z" fill={S} /></g>,
  'cv-line-booster': <g><path d="M19 12h20l8 8v32H19z" fill={W} /><circle cx="30" cy="26" r="4.4" fill="#6366f1" opacity=".85" /><path d="M22 38c1-5 15-5 16 0" stroke="#6366f1" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".85" /><g className="ti-twinkle"><path d="M46 31l1.6 4.2 4.2 1.6-4.2 1.6L46 43l-1.6-4.6-4.2-1.6 4.2-1.6z" fill={S} /></g></g>,
  'whats-for-dinner': <g><path d="M15 31h34v6a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill={W} /><path d="M12 31h40" stroke={W} strokeWidth="3.4" strokeLinecap="round" /><g stroke={S} strokeWidth="3" strokeLinecap="round" fill="none">{[0, 1, 2].map((i) => <path key={i} className="ti-steam" style={{ animationDelay: `${i * 0.5}s` }} d={`M${23 + i * 9} 25c-2-3 2-5 0-8`} />)}</g></g>,
  'market-list-budget': <g><path d="M14 27h36l-4 20a3 3 0 0 1-3 2.4H21a3 3 0 0 1-3-2.4z" fill={W} /><path d="M22 27l6-11M42 27l-6-11" stroke={W} strokeWidth="3.2" strokeLinecap="round" /><g className="ti-bob"><circle cx="27" cy="22" r="4.4" fill={S} /><circle cx="37" cy="21" r="4" fill="#ff8a65" /></g><path d="M26 36v7M32 36v7M38 36v7" stroke="#18a97a" strokeWidth="2.6" strokeLinecap="round" /></g>,
  'house-chore-rota': <g><g className="ti-sweep"><path d="M40 12L26 34" stroke={W} strokeWidth="3.4" strokeLinecap="round" /><path d="M20 34l12 6-6 12-14-8z" fill={S} /></g><path d="M38 54c3 0 5-1 8-1" stroke={W} strokeWidth="2.6" strokeLinecap="round" opacity=".6" /></g>,
  'kind-act-of-the-day': <g><path className="ti-beat" d="M32 50S14 38.5 14 26a9.5 9.5 0 0 1 18-4.2A9.5 9.5 0 0 1 50 26C50 38.5 32 50 32 50z" fill={W} /></g>,
  'kind-note-card': <g><rect x="12" y="22" width="40" height="28" rx="4" fill={W} /><path d="M12 25l20 14 20-14" stroke="#c05ad6" strokeWidth="3" fill="none" strokeLinejoin="round" /><g className="ti-rise"><path d="M32 30S25 25.5 25 21a3.6 3.6 0 0 1 7-1.4A3.6 3.6 0 0 1 39 21c0 4.5-7 9-7 9z" fill={S} /></g></g>,
  'gratitude-jar': <g><rect x="21" y="12" width="22" height="6" rx="2" fill={S} /><path d="M20 20h24v26a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8z" fill={W} opacity=".95" /><g fill="#e8a21a">{[0, 1, 2].map((i) => <path key={i} className="ti-float" style={{ animationDelay: `${i * 0.8}s` }} d={`M${27 + i * 5} 44s-4-2.6-4-5a2 2 0 0 1 4-.8 2 2 0 0 1 4 .8c0 2.4-4 5-4 5z`} />)}</g></g>,
  'image-to-pdf': <g><rect x="12" y="17" width="22" height="22" rx="3" fill={W} /><path d="M14 36l6-8 5 6 3-3 5 5z" fill="#e5484d" opacity=".8" /><circle cx="29" cy="23.5" r="2.4" fill={S} /><g className="ti-bob"><path d="M36 28h10M42 24l4 4-4 4" stroke={W} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g><path d="M36 36h16v14H36z" fill={S} /><text x="44" y="46" textAnchor="middle" fontSize="8" fontWeight="800" fill="#b3262c">PDF</text></g>,
  'image-compressor': <g><g className="ti-squeeze"><rect x="19" y="19" width="26" height="26" rx="5" fill={W} /><path d="M25 39l5-7 4 5 3-3 4 5z" fill="#0ea5a4" opacity=".85" /></g><g stroke={S} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M10 10l7 7M14 17h-4v-4" /><path d="M54 10l-7 7M50 17h4v-4" /><path d="M10 54l7-7M14 47h-4v4" /><path d="M54 54l-7-7M50 47h4v4" /></g></g>,
  'qr-code-generator': <g fill={W}><rect x="14" y="14" width="14" height="14" rx="2.5" /><rect x="36" y="14" width="14" height="14" rx="2.5" /><rect x="14" y="36" width="14" height="14" rx="2.5" /><g fill="#475569"><rect x="18" y="18" width="6" height="6" rx="1" /><rect x="40" y="18" width="6" height="6" rx="1" /><rect x="18" y="40" width="6" height="6" rx="1" /></g><rect x="36" y="36" width="6" height="6" rx="1" /><rect x="44" y="44" width="6" height="6" rx="1" /><rect x="44" y="36" width="6" height="3" rx="1" /><rect className="ti-scan" x="10" y="30.5" width="44" height="3" rx="1.5" fill={S} /></g>,
  'word-counter': <g><g stroke={W} strokeWidth="3.2" strokeLinecap="round"><path d="M14 20h30M14 29h36M14 38h24" /></g><rect className="ti-hl" x="14" y="26" width="0" height="6" rx="3" fill={S} opacity=".55" /><g className="ti-pulse"><rect x="38" y="42" width="16" height="12" rx="6" fill={S} /><text x="46" y="51" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#4c2bb8">123</text></g></g>,
};

// File tools share the art of their family; converters and the photo tool have a little art of their own.
const FAMILY = (slug: string) => /^compress-image-to-/.test(slug) ? 'image-compressor' : slug === 'merge-pdf' || slug === 'split-pdf' || slug === 'sign-pdf' ? 'image-to-pdf' : slug === 'pdf-to-jpg' ? 'convert' : /^compress-pdf/.test(slug) ? 'image-compressor' : /^(heic|webp)-to-/.test(slug) ? 'convert' : slug === 'passport-photo-resizer' ? 'passport' : slug;
ART['convert'] = <g><rect x="10" y="20" width="22" height="22" rx="3" fill={W} /><path d="M12 38l6-8 5 6 3-3 4 5z" fill="#0ea5a4" opacity=".8" /><path d="M36 31h14m-5-6l6 6-6 6" fill="none" stroke={W} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></g>;
ART['passport'] = <g><rect x="16" y="11" width="32" height="42" rx="4" fill={W} /><circle cx="32" cy="27" r="6" fill="#0ea5a4" opacity=".85" /><path d="M21 44c1-7 6-9 11-9s10 2 11 9z" fill="#0ea5a4" opacity=".85" /></g>;
export default function ToolIcon({ slug: rawSlug, size = 56, className = '' }: { slug: string; size?: number; className?: string }) {
  const slug = FAMILY(rawSlug);
  const lottieFile = LOTTIE_FILE[rawSlug];
  const hue = HUE[slug] ?? (slug === 'convert' || slug === 'passport' ? '#0ea5a4' : '#7c5cff');
  const host = useRef<HTMLSpanElement>(null);
  const hasLottie = !!lottieFile;
  useEffect(() => {
    if (!hasLottie || !host.current) return;
    let anim: { destroy: () => void } | undefined; let dead = false;
    import('lottie-web/build/player/lottie_light').then((m) => {
      if (dead || !host.current) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      anim = m.default.loadAnimation({ container: host.current, renderer: 'svg', loop: !reduce, autoplay: !reduce, path: `/lottie/${lottieFile}.json` });
      host.current.dataset.on = '1';
    });
    return () => { dead = true; anim?.destroy(); };
  }, [lottieFile, hasLottie]);
  return (
    <span className={`ti ${className}`} style={{ width: size, height: size, ['--hue' as string]: hue }} aria-hidden="true">
      <svg viewBox="0 0 64 64" width={size} height={size} focusable="false">
        <rect width="64" height="64" rx="18" fill={hue} />
        <path d="M0 18A18 18 0 0 1 18 0h28a18 18 0 0 1 18 18v6C46 30 18 30 0 24z" fill="#fff" opacity=".14" />
        <rect width="64" height="64" rx="18" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" />
        <g className="ti__art">{ART[slug] ?? <circle cx="32" cy="32" r="12" fill={W} />}</g>
      </svg>
      {hasLottie && <span className="ti__lottie" ref={host} />}
    </span>
  );
}
