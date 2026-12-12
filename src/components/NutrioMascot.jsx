// Whimsical Minimalist Pastel SVG Illustrations & Data Rings for Nutrio

export function NutrioLogoMark({ size = 38, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="48" height="48" rx="16" fill="#E6F6ED" />
      <rect x="1" y="1" width="46" height="46" rx="15" stroke="#B5E4CA" strokeWidth="1.5" />
      {/* Little sprout leaves */}
      <path
        d="M24 19C24 12.5 29 9 34 10C33.5 15.5 29.5 19 24 19Z"
        fill="#2EA169"
      />
      <path
        d="M24 19C24 13.5 19.5 10.5 15 11.5C15.5 16 19 19 24 19Z"
        fill="#69C996"
      />
      {/* Cute pastel bowl */}
      <path
        d="M11 23.5C11 22.67 11.67 22 12.5 22H35.5C36.33 22 37 22.67 37 23.5V25C37 32.18 31.18 38 24 38C16.82 38 11 32.18 11 25V23.5Z"
        fill="#FFFFFF"
        stroke="#1E8857"
        strokeWidth="2"
      />
      {/* Smiling kawaii minimalist face */}
      <circle cx="19.5" cy="28.5" r="1.5" fill="#135437" />
      <circle cx="28.5" cy="28.5" r="1.5" fill="#135437" />
      <path
        d="M21.5 31.2C22.4 32.3 25.6 32.3 26.5 31.2"
        stroke="#135437"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Rosy pastel cheeks */}
      <ellipse cx="16.4" cy="30.2" rx="2" ry="1.2" fill="#F8B4C6" />
      <ellipse cx="31.6" cy="30.2" rx="2" ry="1.2" fill="#F8B4C6" />
    </svg>
  );
}

export function HappyPlateIllustration({ size = 84, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="48" cy="50" r="36" fill="#FFFFFF" stroke="#E4DDD0" strokeWidth="2.5" />
      <circle cx="48" cy="50" r="28" fill="#FDFCF8" stroke="#EAE4D8" strokeWidth="1.5" strokeDasharray="4 4" />
      {/* Cute little avocado/leaf accent */}
      <path d="M48 22C48 14 55 10 61 12C60 18 55 22 48 22Z" fill="#69C996" />
      <path d="M48 22C48 15 42 12 37 13.5C38 18.5 42 22 48 22Z" fill="#2EA169" />
      {/* Smiling face */}
      <circle cx="38" cy="48" r="2.6" fill="#1F2925" />
      <circle cx="58" cy="48" r="2.6" fill="#1F2925" />
      <path d="M43 54C45 57 51 57 53 54" stroke="#1F2925" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="33" cy="52" rx="3.5" ry="2" fill="#FACBB0" />
      <ellipse cx="63" cy="52" rx="3.5" ry="2" fill="#FACBB0" />
    </svg>
  );
}

export function CalorieRing({ consumed = 0, target = 2000, size = 132, label = 'kkal' }) {
  const pct = Math.min(100, Math.max(0, Math.round((consumed / Math.max(1, target)) * 100)));
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (pct / 100) * circ;
  const over = consumed > target;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 124 124" className="-rotate-90" aria-hidden="true">
        <circle cx="62" cy="62" r={r} fill="none" stroke="#EAE4D8" strokeWidth="10" />
        <circle
          cx="62"
          cy="62"
          r={r}
          fill="none"
          stroke={over ? '#DC6B35' : '#1E8857'}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          className="transition-all duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="font-mono text-2xl font-bold tracking-tight text-ink tabular-nums leading-none">
          {consumed}
        </span>
        <span className="text-[11px] font-medium text-ink-soft mt-1 tabular-nums">
          / {target} {label}
        </span>
      </div>
    </div>
  );
}

export function NutriGradeBadge({ grade = 'A', compact = false }) {
  const styles = {
    A: 'bg-matcha-bg text-matcha-ink border-matcha-border',
    B: 'bg-[#EEF8DF] text-[#2F5B15] border-[#C5E39B]',
    C: 'bg-butter-bg text-butter-ink border-butter-border',
    D: 'bg-blush-bg text-blush-ink border-blush-border',
  };
  const cls = styles[grade] || styles.B;

  if (compact) {
    return (
      <span
        className={`inline-flex items-center justify-center w-6 h-6 rounded-lg border text-xs font-mono font-bold shrink-0 ${cls}`}
        title={`Nutri Level ${grade}`}
      >
        {grade}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 ${cls}`}>
      <span className="font-mono font-bold">{grade}</span>
      <span>Nutri Level</span>
    </span>
  );
}
