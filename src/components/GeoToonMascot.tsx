import type { ToonTip } from '../types/soil';

interface GeoToonMascotProps {
  tip: ToonTip;
  compact?: boolean;
  className?: string;
}

export function GeoToonCharacter({ mood }: { mood: ToonTip['mood'] }) {
  const accentColor =
    mood === 'warn'
      ? '#DC2626'
      : mood === 'happy'
        ? '#059669'
        : mood === 'calc'
          ? '#6D28D9'
          : '#0284C7';

  return (
    <svg
      viewBox="0 0 96 108"
      className="w-full h-full select-none"
      role="img"
      aria-label={`Geo-Toon civil engineer mascot (${mood})`}
    >
      {/* Subtle circular backdrop */}
      <circle cx="48" cy="56" r="40" fill={mood === 'warn' ? '#FEF2F2' : mood === 'happy' ? '#ECFDF5' : mood === 'calc' ? '#F5F3FF' : '#EFF6FF'} stroke={accentColor} strokeWidth="2" strokeOpacity="0.25" />

      {/* Shoulders & High-vis Safety Vest */}
      <path d="M22 92 C22 74, 34 68, 48 68 C62 68, 74 74, 74 92 L74 96 L22 96 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
      {/* Shirt center */}
      <path d="M40 69 L48 84 L56 69 Z" fill="#1E3A8A" />
      {/* Reflective vest stripes */}
      <rect x="28" y="75" width="5" height="20" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />
      <rect x="63" y="75" width="5" height="20" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1" />

      {/* Neck */}
      <rect x="42" y="61" width="12" height="10" rx="4" fill="#FBBF8A" stroke="#78350F" strokeWidth="1.5" />

      {/* Ears */}
      <circle cx="29" cy="48" r="5" fill="#FBBF8A" stroke="#78350F" strokeWidth="1.6" />
      <circle cx="67" cy="48" r="5" fill="#FBBF8A" stroke="#78350F" strokeWidth="1.6" />

      {/* Face */}
      <rect x="30" y="30" width="36" height="34" rx="16" fill="#FCD3A8" stroke="#78350F" strokeWidth="1.8" />

      {/* Cheeks */}
      <ellipse cx="37" cy="51" rx="3.2" ry="1.8" fill="#F87171" opacity="0.32" />
      <ellipse cx="59" cy="51" rx="3.2" ry="1.8" fill="#F87171" opacity="0.32" />

      {/* Glasses */}
      <g stroke="#1E293B" strokeWidth="1.8" fill="none">
        <rect x="35" y="42" width="11" height="8" rx="3" fill="#FFFFFF" fillOpacity="0.65" />
        <rect x="50" y="42" width="11" height="8" rx="3" fill="#FFFFFF" fillOpacity="0.65" />
        <line x1="46" y1="45.5" x2="50" y2="45.5" />
      </g>

      {/* Eyes */}
      {mood === 'happy' ? (
        <>
          <path d="M38 46.5 Q40.5 43.5 43 46.5" stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M53 46.5 Q55.5 43.5 58 46.5" stroke="#0F172A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="40.5" cy="46" r="2" fill="#0F172A" />
          <circle cx="55.5" cy="46" r="2" fill="#0F172A" />
          <circle cx="41.2" cy="45.2" r="0.7" fill="#FFFFFF" />
          <circle cx="56.2" cy="45.2" r="0.7" fill="#FFFFFF" />
        </>
      )}

      {/* Eyebrows */}
      {mood === 'warn' ? (
        <>
          <path d="M36 39 L44 41" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          <path d="M60 39 L52 41" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M36 40 Q40 38 44 40" stroke="#78350F" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M52 40 Q56 38 60 40" stroke="#78350F" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* Mouth */}
      {mood === 'warn' ? (
        <ellipse cx="48" cy="56" rx="3.2" ry="3.8" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1" />
      ) : mood === 'happy' ? (
        <path d="M41 53.5 Q48 61 55 53.5 Z" fill="#FFFFFF" stroke="#78350F" strokeWidth="1.5" strokeLinejoin="round" />
      ) : (
        <path d="M42.5 54 Q48 58.5 53.5 54" stroke="#78350F" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}

      {/* Yellow Civil Engineer Hard Hat */}
      <path d="M26 35 C26 19, 36 12, 48 12 C60 12, 70 19, 70 35 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
      {/* Hard hat top ridge */}
      <path d="M44 12.5 L52 12.5 L51 28 L45 28 Z" fill="#EAB308" stroke="#854D0E" strokeWidth="1.2" />
      {/* Hard hat brim */}
      <rect x="22" y="31" width="52" height="6" rx="3" fill="#EAB308" stroke="#854D0E" strokeWidth="1.8" />
      {/* Hat logo mark */}
      <circle cx="48" cy="23" r="3.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="1" />

      {/* Prop badge in corner */}
      {mood === 'warn' && (
        <g transform="translate(68, 60)">
          <polygon points="10,0 20,18 0,18" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="10" y1="6" x2="10" y2="12" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <circle cx="10" cy="15" r="1.1" fill="#FFFFFF" />
        </g>
      )}
      {mood === 'calc' && (
        <g transform="translate(66, 60)">
          <rect x="0" y="0" width="20" height="24" rx="3" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="3" y="3" width="14" height="6" rx="1" fill="#A5B4FC" />
          <circle cx="5.5" cy="13" r="1.4" fill="#94A3B8" />
          <circle cx="10" cy="13" r="1.4" fill="#94A3B8" />
          <circle cx="14.5" cy="13" r="1.4" fill="#F59E0B" />
          <circle cx="5.5" cy="18" r="1.4" fill="#94A3B8" />
          <circle cx="10" cy="18" r="1.4" fill="#94A3B8" />
          <circle cx="14.5" cy="18" r="1.4" fill="#10B981" />
        </g>
      )}
      {mood === 'tip' && (
        <g transform="translate(66, 59)">
          <rect x="0" y="2" width="19" height="23" rx="2.5" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
          <rect x="5" y="0" width="9" height="4" rx="1" fill="#64748B" />
          <line x1="4" y1="9" x2="15" y2="9" stroke="#0284C7" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="4" y1="13.5" x2="13" y2="13.5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="4" y1="18" x2="11" y2="18" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {mood === 'happy' && (
        <g transform="translate(67, 61)">
          <circle cx="10" cy="10" r="10" fill="#059669" stroke="#065F46" strokeWidth="1.5" />
          <path d="M5.5 10.5 L8.8 13.8 L14.8 7.2" stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

export function GeoToonMascot({ tip, compact = false, className = '' }: GeoToonMascotProps) {
  const bubbleStyles =
    tip.mood === 'warn'
      ? 'bg-red-50 border-red-200 text-red-950'
      : tip.mood === 'happy'
        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
        : tip.mood === 'calc'
          ? 'bg-purple-50 border-purple-200 text-purple-950'
          : 'bg-sky-50 border-sky-200 text-sky-950';

  const titleColor =
    tip.mood === 'warn'
      ? 'text-red-800'
      : tip.mood === 'happy'
        ? 'text-emerald-800'
        : tip.mood === 'calc'
          ? 'text-purple-800'
          : 'text-sky-800';

  const tailBorderColor =
    tip.mood === 'warn'
      ? 'border-r-red-200'
      : tip.mood === 'happy'
        ? 'border-r-emerald-200'
        : tip.mood === 'calc'
          ? 'border-r-purple-200'
          : 'border-r-sky-200';

  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className={`${compact ? 'w-14 h-16' : 'w-20 h-[90px] sm:w-22 sm:h-24'} shrink-0`}>
        <GeoToonCharacter mood={tip.mood} />
      </div>
      <div className={`relative flex-1 border rounded-xl ${compact ? 'px-3 py-2.5' : 'px-4 py-3'} ${bubbleStyles}`}>
        <span
          aria-hidden="true"
          className={`hidden sm:block absolute -left-[7px] top-6 w-0 h-0 border-y-[6px] border-y-transparent border-r-[7px] ${tailBorderColor}`}
        />
        <p className={`text-xs font-semibold tracking-tight ${titleColor}`}>
          Geo-Toon · {tip.title}
        </p>
        <p className={`${compact ? 'text-[13px]' : 'text-sm'} leading-relaxed mt-1 text-slate-800`}>
          {tip.message}
        </p>
      </div>
    </div>
  );
}
