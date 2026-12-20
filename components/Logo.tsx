type EmblemProps = {
  size?: number;
  className?: string;
  idPrefix?: string;
};

export function Emblem({ size = 64, className = "", idPrefix = "ydf" }: EmblemProps) {
  const gold = `${idPrefix}-gold`;
  const glow = `${idPrefix}-glow`;
  const bowl = `${idPrefix}-bowl`;
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="Yashwanth Dry Fruits and Spices royal emblem"
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.35" stopColor="#FFD700" />
          <stop offset="0.68" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#8C651A" />
        </linearGradient>
        <radialGradient id={glow} cx="0.5" cy="0.45" r="0.55">
          <stop offset="0" stopColor="#D4AF37" stopOpacity="0.32" />
          <stop offset="1" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bowl} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE17A" />
          <stop offset="0.5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#7A5516" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="95" fill="#100D09" />
      <circle cx="100" cy="100" r="92" fill={`url(#${glow})`} />
      <circle cx="100" cy="100" r="95" fill="none" stroke={`url(#${gold})`} strokeWidth="1.5" opacity="0.55" />
      <circle cx="100" cy="100" r="86" fill="none" stroke={`url(#${gold})`} strokeWidth="3" />
      <circle cx="100" cy="100" r="79" fill="none" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2 6" opacity="0.85" />

      {/* Crown */}
      <path d="M74 49 L80 30 L90 42 L100 21 L110 42 L120 30 L126 49 Z" fill={`url(#${gold})`} stroke="#FFF1B8" strokeWidth="1" strokeLinejoin="round" />
      <circle cx="80" cy="28" r="3" fill="#FFD700" />
      <circle cx="100" cy="19" r="3.4" fill="#FFF1B8" />
      <circle cx="120" cy="28" r="3" fill="#FFD700" />
      <rect x="72" y="50" width="56" height="5" rx="2.5" fill={`url(#${gold})`} />

      {/* Laurel */}
      <path d="M36 116 C38 144 60 166 90 175" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M164 116 C162 144 140 166 110 175" fill="none" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <g fill="#D4AF37" opacity="0.75">
        <ellipse cx="34" cy="128" rx="6" ry="2.6" transform="rotate(-55 34 128)" />
        <ellipse cx="39" cy="143" rx="6" ry="2.6" transform="rotate(-42 39 143)" />
        <ellipse cx="48" cy="156" rx="6" ry="2.6" transform="rotate(-28 48 156)" />
        <ellipse cx="61" cy="167" rx="6" ry="2.6" transform="rotate(-12 61 167)" />
        <ellipse cx="166" cy="128" rx="6" ry="2.6" transform="rotate(55 166 128)" />
        <ellipse cx="161" cy="143" rx="6" ry="2.6" transform="rotate(42 161 143)" />
        <ellipse cx="152" cy="156" rx="6" ry="2.6" transform="rotate(28 152 156)" />
        <ellipse cx="139" cy="167" rx="6" ry="2.6" transform="rotate(12 139 167)" />
      </g>

      {/* Bowl */}
      <ellipse cx="100" cy="158" rx="40" ry="5" fill="#000" opacity="0.45" />
      <rect x="86" y="151" width="28" height="7" rx="3" fill="#8C651A" />
      <path d="M50 107 C54 137 72 153 100 153 C128 153 146 137 150 107 Z" fill={`url(#${bowl})`} />
      <path d="M62 118 C66 135 78 144 92 147" fill="none" stroke="#FFF6D0" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <g transform="translate(100 131) scale(0.62)" opacity="0.85">
        <path d="M0 -15 L3.8 -4.2 L15 -4.2 L6 2.6 L9.4 13.6 L0 7 L-9.4 13.6 L-6 2.6 L-15 -4.2 L-3.8 -4.2 Z" fill="#5B3B10" />
      </g>

      {/* Nuts heap */}
      <ellipse cx="82" cy="99" rx="12" ry="6.5" transform="rotate(-28 82 99)" fill="#D29252" stroke="#F5D48A" strokeWidth="1" />
      <ellipse cx="94" cy="92" rx="11" ry="6" transform="rotate(22 94 92)" fill="#BC7C40" stroke="#F0CB86" strokeWidth="1" />
      <path d="M103 94 C110 83 123 85 125 94 C126 103 115 108 110 101 C114 100 117 95 113 92 C110 90 106 93 106 98 Z" fill="#F1D9A8" stroke="#D4AF37" strokeWidth="0.9" />
      <ellipse cx="89" cy="104" rx="8" ry="4.6" transform="rotate(-16 89 104)" fill="#B7C77A" stroke="#E9E2A8" strokeWidth="0.8" />
      <circle cx="112" cy="101" r="8" fill="#B07A45" stroke="#E8C27C" strokeWidth="1" />
      <path d="M108 101 C110 97 114 97 116 101 M109 104 C111 102 113 102 115 104" fill="none" stroke="#6B4226" strokeWidth="1" strokeLinecap="round" />
      <circle cx="77" cy="107" r="4" fill="#8E5A2F" />
      <circle cx="122" cy="107" r="3.7" fill="#7A4A24" />
      <ellipse cx="128" cy="102" rx="6" ry="3.3" transform="rotate(32 128 102)" fill="#9DB36B" stroke="#DDE3A5" strokeWidth="0.7" />
      <rect x="66" y="101" width="19" height="5" rx="2.5" transform="rotate(-24 66 101)" fill="#8E5A2F" stroke="#D6A363" strokeWidth="0.7" />
      <ellipse cx="100" cy="107" rx="48" ry="10" fill="#1B120A" stroke={`url(#${gold})`} strokeWidth="3" />

      {/* Sparkles */}
      <path d="M158 58 l2.4 7 7 2.4 -7 2.4 -2.4 7 -2.4 -7 -7 -2.4 7 -2.4 Z" fill="#FFE58A" />
      <path d="M43 74 l1.8 5 5 1.8 -5 1.8 -1.8 5 -1.8 -5 -5 -1.8 5 -1.8 Z" fill="#FFD700" opacity="0.8" />
      <path d="M151 152 l1.6 4.6 4.6 1.6 -4.6 1.6 -1.6 4.6 -1.6 -4.6 -4.6 -1.6 4.6 -1.6 Z" fill="#FFE58A" opacity="0.75" />
    </svg>
  );
}

type LogoProps = {
  size?: number;
  className?: string;
  textClass?: string;
  subClass?: string;
  showTagline?: boolean;
  animated?: boolean;
  idPrefix?: string;
};

export function Logo({
  size = 58,
  className = "",
  textClass = "text-[1.02rem] sm:text-[1.18rem]",
  subClass = "text-[0.5rem] sm:text-[0.56rem]",
  showTagline = false,
  animated = false,
  idPrefix = "logo",
}: LogoProps) {
  return (
    <span className={`logo-lockup ${className}`}>
      <Emblem size={size} className={`logo-mark ${animated ? "spin-slow" : ""}`} idPrefix={idPrefix} />
      <span className="min-w-0">
        <span className={`logo-word ${textClass}`}>YASHWANTH</span>
        <span className={`logo-sub ${subClass}`}>DRY FRUITS &amp; SPICES</span>
        {showTagline ? (
          <span className="mt-2 block text-[0.62rem] italic tracking-wide text-royal/80" style={{ fontFamily: "var(--font-playfair)" }}>
            Nature&apos;s Goodness, Freshness in Every Bite!
          </span>
        ) : null}
      </span>
    </span>
  );
}
