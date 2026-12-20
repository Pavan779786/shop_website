export function FloatingNuts() {
  return (
    <div aria-hidden="true">
      <svg className="floaty f1" viewBox="0 0 72 52" fill="none">
        <defs>
          <linearGradient id="fn-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6D68A" />
            <stop offset="0.55" stopColor="#C88A4A" />
            <stop offset="1" stopColor="#7A4A22" />
          </linearGradient>
        </defs>
        <g transform="rotate(-24 36 26)">
          <ellipse cx="36" cy="26" rx="29" ry="16" fill="url(#fn-a)" />
          <path d="M12 22 C24 12 48 12 60 22" stroke="#FFE9B0" strokeWidth="1.6" opacity="0.65" fill="none" />
          <path d="M16 32 C26 37 44 38 56 31" stroke="#5E3717" strokeWidth="1.2" opacity="0.5" fill="none" />
        </g>
      </svg>
      <svg className="floaty f2" viewBox="0 0 68 56" fill="none">
        <defs>
          <linearGradient id="fn-b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF2CC" />
            <stop offset="0.6" stopColor="#E8C98D" />
            <stop offset="1" stopColor="#9A6B3A" />
          </linearGradient>
        </defs>
        <path d="M19 39 C10 28 22 10 41 11 C57 12 64 28 55 40 C48 50 31 50 26 41 C24 37 28 32 33 33 C38 34 39 40 35 43" stroke="url(#fn-b)" strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M20 37 C14 28 24 15 40 15" stroke="#FFF6DE" strokeWidth="2" strokeLinecap="round" opacity="0.6" fill="none" />
      </svg>
      <svg className="floaty f3" viewBox="0 0 52 52" fill="none">
        <defs>
          <linearGradient id="fn-c" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E7E6A4" />
            <stop offset="0.55" stopColor="#B5C477" />
            <stop offset="1" stopColor="#6C7E3B" />
          </linearGradient>
        </defs>
        <g transform="rotate(28 26 26)">
          <ellipse cx="26" cy="26" rx="20" ry="12" fill="url(#fn-c)" />
          <path d="M9 26 C18 20 34 20 43 26" stroke="#FFF9D6" strokeWidth="1.5" opacity="0.7" fill="none" />
        </g>
      </svg>
      <svg className="floaty f4" viewBox="0 0 86 62" fill="none">
        <defs>
          <linearGradient id="fn-d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE58A" />
            <stop offset="0.6" stopColor="#C99832" />
            <stop offset="1" stopColor="#6F4A16" />
          </linearGradient>
        </defs>
        <path d="M8 16 C22 6 64 6 78 16" stroke="url(#fn-d)" strokeWidth="5" strokeLinecap="round" />
        <path d="M20 11 L31 5 L31 17 Z M43 8 L54 3 L54 14 Z" fill="#E8C36A" opacity="0.8" />
        <circle cx="64" cy="10" r="3" fill="#FFE58A" />
      </svg>
    </div>
  );
}
