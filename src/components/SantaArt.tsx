/** Our own Santa: a shaded, animated SVG character drawn in code. */
export default function SantaArt({ talking = false, className = '' }: { talking?: boolean; className?: string }) {
  return (
    <svg className={`santa ${talking ? 'is-talking' : ''} ${className}`} viewBox="0 0 220 260" role="img" aria-label="Father Christmas, smiling">
      <defs>
        <linearGradient id="sc-coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff4a4a" /><stop offset=".55" stopColor="#d4182c" /><stop offset="1" stopColor="#8d0b1f" /></linearGradient>
        <linearGradient id="sc-hat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff5555" /><stop offset=".6" stopColor="#c8142a" /><stop offset="1" stopColor="#7e0a1c" /></linearGradient>
        <radialGradient id="sc-skin" cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#ffd9bf" /><stop offset=".7" stopColor="#f2aa86" /><stop offset="1" stopColor="#d98160" /></radialGradient>
        <linearGradient id="sc-beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#f0eef7" /><stop offset="1" stopColor="#c9c6dc" /></linearGradient>
        <radialGradient id="sc-fur" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d9d6ea" /></radialGradient>
        <radialGradient id="sc-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <filter id="sc-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
      </defs>
      <circle cx="110" cy="130" r="108" fill="url(#sc-glow)" />
      {/* body */}
      <g className="santa__body">
        <path d="M34 258 C34 196 62 168 110 168 C158 168 186 196 186 258 Z" fill="url(#sc-coat)" />
        <path d="M96 168 H124 V258 H96 Z" fill="url(#sc-fur)" />
        <rect x="34" y="214" width="152" height="18" fill="#2a1418" opacity=".9" /><rect x="94" y="212" width="32" height="22" rx="4" fill="#f4c542" stroke="#b8860b" strokeWidth="2" /><rect x="102" y="219" width="16" height="8" rx="2" fill="#2a1418" />
        <path d="M44 200 C28 206 24 236 40 246" stroke="url(#sc-fur)" strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M60 176 C70 172 80 172 90 174" stroke="#fff" strokeOpacity=".25" strokeWidth="3" fill="none" />
      </g>
      {/* waving hand */}
      <g className="santa__hand">
        <path d="M178 208 C196 190 200 168 192 152" stroke="url(#sc-coat)" strokeWidth="22" fill="none" strokeLinecap="round" />
        <circle cx="192" cy="146" r="16" fill="#fff" /><circle cx="192" cy="146" r="16" fill="url(#sc-fur)" />
        <circle cx="193" cy="132" r="8" fill="url(#sc-skin)" /><circle cx="184" cy="136" r="6.5" fill="url(#sc-skin)" /><circle cx="201" cy="136" r="6.5" fill="url(#sc-skin)" />
      </g>
      {/* head group bobs */}
      <g className="santa__head">
        {/* beard */}
        <path d="M52 108 C40 150 60 196 110 206 C160 196 180 150 168 108 C150 128 70 128 52 108Z" fill="url(#sc-beard)" />
        <path d="M70 150 C80 176 96 190 110 192" stroke="#bdb9d6" strokeWidth="2" fill="none" opacity=".6" /><path d="M150 150 C140 176 124 190 110 192" stroke="#bdb9d6" strokeWidth="2" fill="none" opacity=".6" /><path d="M90 168 C96 182 104 188 110 190 M130 168 C124 182 116 188 110 190" stroke="#d8d5ea" strokeWidth="2" fill="none" />
        {/* face */}
        <ellipse cx="110" cy="100" rx="46" ry="44" fill="url(#sc-skin)" />
        <ellipse cx="82" cy="112" rx="11" ry="8" fill="#ff7a7a" opacity=".45" filter="url(#sc-soft)" /><ellipse cx="138" cy="112" rx="11" ry="8" fill="#ff7a7a" opacity=".45" filter="url(#sc-soft)" />
        {/* eyes */}
        <g className="santa__eyes">
          <ellipse cx="92" cy="94" rx="6.5" ry="7.5" fill="#fff" /><ellipse cx="128" cy="94" rx="6.5" ry="7.5" fill="#fff" />
          <circle cx="93" cy="95" r="4.4" fill="#2f6f9f" /><circle cx="127" cy="95" r="4.4" fill="#2f6f9f" />
          <circle cx="93" cy="95" r="2.2" fill="#0d1a28" /><circle cx="127" cy="95" r="2.2" fill="#0d1a28" />
          <circle cx="94.6" cy="93" r="1.3" fill="#fff" /><circle cx="128.6" cy="93" r="1.3" fill="#fff" />
        </g>
        <path d="M80 84 C88 76 98 77 102 82" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M118 82 C122 77 132 76 140 84" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M80 84 C88 76 98 77 102 82 M118 82 C122 77 132 76 140 84" stroke="#e4e1f2" strokeWidth="1.5" fill="none" />
        {/* nose */}
        <ellipse cx="110" cy="108" rx="9" ry="7.5" fill="#f08a6e" /><ellipse cx="107" cy="105.5" rx="3" ry="2" fill="#ffd0bd" opacity=".8" />
        {/* moustache */}
        <path d="M110 114 C98 108 76 112 70 126 C84 132 100 126 110 120 C120 126 136 132 150 126 C144 112 122 108 110 114Z" fill="url(#sc-beard)" stroke="#d3d0e6" strokeWidth="1" />
        {/* mouth */}
        <path className="santa__mouth" d="M96 134 C102 146 118 146 124 134 C118 138 102 138 96 134Z" fill="#8a1428" />
        <path d="M100 141 C106 145 114 145 120 141" stroke="#ff7a8a" strokeWidth="2" fill="none" opacity=".7" />
        {/* hat */}
        <path d="M60 70 C60 28 100 4 150 8 C176 10 186 30 176 46 C170 56 172 64 164 70 Z" fill="url(#sc-hat)" />
        <path d="M70 40 C90 22 120 16 150 18" stroke="#fff" strokeOpacity=".22" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="52" y="62" width="124" height="22" rx="11" fill="url(#sc-fur)" /><path d="M60 72 H168" stroke="#cfcbe3" strokeWidth="1.5" opacity=".6" />
        <circle cx="178" cy="48" r="12" fill="url(#sc-fur)" />
      </g>
    </svg>
  );
}
