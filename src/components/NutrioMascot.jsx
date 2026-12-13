import { useState } from 'react';
import { Sparkles } from 'lucide-react';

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

export function PiriCompanion({
  mood = 'happy',
  message = '',
  onTap,
  tapHint = 'Ketuk Piri!',
  badgeLabel = 'Piri · Eco-Nutri Buddy',
}) {
  const [squish, setSquish] = useState(false);

  const handlePress = () => {
    setSquish(true);
    window.setTimeout(() => setSquish(false), 360);
    if (onTap) onTap();
  };

  const leafFill =
    mood === 'nudge' ? '#DC6B35' : mood === 'hydrated' ? '#167EB3' : '#1E8857';
  const cheekFill =
    mood === 'nudge' ? '#FACBB0' : mood === 'hydrated' ? '#B0DCF7' : '#F6B9CD';
  const cardTone =
    mood === 'nudge'
      ? 'bg-peach-bg/45 border-peach-border'
      : mood === 'hydrated'
        ? 'bg-sky-bg/45 border-sky-border'
        : 'bg-surface border-line';

  return (
    <div className={`rounded-3xl border p-3.5 sm:p-4 flex items-center gap-3.5 shadow-xs ${cardTone}`}>
      <button
        type="button"
        onClick={handlePress}
        aria-label={`${badgeLabel}: ${message}. ${tapHint}`}
        className={`relative shrink-0 w-[68px] h-[68px] rounded-2xl bg-cream border border-line flex items-center justify-center transition-transform ${
          squish ? 'scale-90' : 'hover:scale-[1.03]'
        }`}
      >
        <svg viewBox="0 0 120 120" className="w-14 h-14 piri-float overflow-visible" aria-hidden="true">
          <defs>
            <radialGradient id="piriCeramicBowl" cx="38%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#F6F3EC" />
              <stop offset="100%" stopColor="#E4DDD0" />
            </radialGradient>
            <linearGradient id="piriBowlRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8FC1A9" />
              <stop offset="50%" stopColor="#1E8857" />
              <stop offset="100%" stopColor="#8FC1A9" />
            </linearGradient>
          </defs>

          <ellipse cx="60" cy="108" rx="30" ry="5" fill="#D6CEBE" opacity="0.65" />

          {/* Botanical Sprout */}
          <g className="piri-leaf">
            <path d="M60 35 C60 22, 60 17, 60 15" stroke="#135437" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M60 21 C47 12, 37 18, 42 27 C46 33, 56 28, 60 21 Z" fill={leafFill} />
            <path d="M60 18 C73 9, 84 15, 79 24 C75 30, 64 25, 60 18 Z" fill="#69C996" />
          </g>

          {/* Rice Mound */}
          <path d="M30 52 C30 35, 90 35, 90 52 Z" fill="#FFFFFF" stroke="#E4DDD0" strokeWidth="1.5" />

          {/* Ceramic Bowl */}
          <path
            d="M22 52 H98 C98 83, 82 97, 60 97 C38 97, 22 83, 22 52 Z"
            fill="url(#piriCeramicBowl)"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <rect x="21" y="50" width="78" height="7" rx="3.5" fill="url(#piriBowlRim)" />
          <path d="M44 96 H76 L73 103 H47 Z" fill="#EAE4D8" stroke="#FFFFFF" strokeWidth="1.2" />

          {/* Pastel Cheeks */}
          <ellipse cx="38" cy="74" rx="6.5" ry="4" fill={cheekFill} opacity="0.85" />
          <ellipse cx="82" cy="74" rx="6.5" ry="4" fill={cheekFill} opacity="0.85" />

          {mood === 'nudge' ? (
            <>
              <circle cx="46" cy="68" r="4.3" fill="#1F2925" />
              <circle cx="44.8" cy="66.5" r="1.4" fill="#FFFFFF" />
              <circle cx="74" cy="68" r="4.3" fill="#1F2925" />
              <circle cx="72.8" cy="66.5" r="1.4" fill="#FFFFFF" />
              <path
                d="M54 81 Q57 78 60 81 Q63 84 66 81"
                fill="none"
                stroke="#1F2925"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          ) : mood === 'hydrated' ? (
            <>
              <path d="M40 69 Q46 62 52 69" fill="none" stroke="#1F2925" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M68 69 Q74 62 80 69" fill="none" stroke="#1F2925" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M52 78 Q60 87 68 78 Z" fill="#1E8857" />
              <path d="M98 30 C98 30, 104 38, 104 42 A6 6 0 1 1 92 42 C92 38, 98 30, 98 30 Z" fill="#167EB3" />
            </>
          ) : (
            <>
              <g className="piri-blink">
                <circle cx="46" cy="68" r="4" fill="#1F2925" />
                <circle cx="44.8" cy="66.6" r="1.3" fill="#FFFFFF" />
                <circle cx="74" cy="68" r="4" fill="#1F2925" />
                <circle cx="72.8" cy="66.6" r="1.3" fill="#FFFFFF" />
              </g>
              <path
                d="M53 78 Q56.5 82 60 78 Q63.5 82 67 78"
                fill="none"
                stroke="#1F2925"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          )}

          {mood === 'scanning' && (
            <g className="animate-pulse">
              <circle cx="78" cy="72" r="14" fill="#E6F6ED" fillOpacity="0.75" stroke="#1E8857" strokeWidth="3" />
              <line x1="88" y1="82" x2="100" y2="94" stroke="#1E8857" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-0.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase text-matcha-ink">
            <Sparkles size={13} aria-hidden="true" />
            <span>{badgeLabel}</span>
          </span>
          {onTap && (
            <button
              type="button"
              onClick={handlePress}
              className="text-[11px] font-bold text-ink-soft underline decoration-dotted hover:text-ink py-0.5 px-1.5 rounded-lg"
            >
              {tapHint}
            </button>
          )}
        </div>
        <p className="text-xs sm:text-sm font-semibold text-ink leading-snug">{message}</p>
      </div>
    </div>
  );
}
