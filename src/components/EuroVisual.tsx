import { useId } from 'react';
import type { Denomination } from '../types/supermarket';

interface EuroVisualProps {
  value: Denomination;
}

const NOTE_THEMES: Record<
  5 | 10 | 20 | 50,
  {
    bg1: string;
    bg2: string;
    bg3: string;
    accent: string;
    arch: string;
    emerald: string;
  }
> = {
  5: {
    bg1: '#e5e7eb',
    bg2: '#cbd5e1',
    bg3: '#94a3b8',
    accent: '#475569',
    arch: '#64748b',
    emerald: '#059669',
  },
  10: {
    bg1: '#fee2e2',
    bg2: '#fca5a5',
    bg3: '#f87171',
    accent: '#b91c1c',
    arch: '#991b1b',
    emerald: '#047857',
  },
  20: {
    bg1: '#dbeafe',
    bg2: '#93c5fd',
    bg3: '#60a5fa',
    accent: '#1d4ed8',
    arch: '#1e40af',
    emerald: '#0d9488',
  },
  50: {
    bg1: '#ffedd5',
    bg2: '#fdba74',
    bg3: '#fb923c',
    accent: '#c2410c',
    arch: '#9a3412',
    emerald: '#059669',
  },
};

export function EuroVisual({ value }: EuroVisualProps) {
  const uid = useId().replace(/:/g, '');

  if (value === 1 || value === 2) {
    const isOne = value === 1;
    const ringLight = isOne ? '#f5d77f' : '#f1f5f9';
    const ringMid = isOne ? '#d4a438' : '#cbd5e1';
    const ringDark = isOne ? '#8f6716' : '#64748b';
    const coreLight = isOne ? '#f8fafc' : '#f7dc88';
    const coreMid = isOne ? '#cbd5e1' : '#d6a437';
    const coreDark = isOne ? '#64748b' : '#8c6314';

    const ringId = `euro-ring-${value}-${uid}`;
    const coreId = `euro-core-${value}-${uid}`;

    const stars = Array.from({ length: 12 }, (_, i) => {
      const angle = ((i * 30 - 90) * Math.PI) / 180;
      const x = 60 + 49 * Math.cos(angle);
      const y = 60 + 49 * Math.sin(angle);
      return (
        <circle
          key={i}
          cx={x.toFixed(1)}
          cy={y.toFixed(1)}
          r="1.8"
          fill="#fffbeb"
          opacity="0.95"
        />
      );
    });

    return (
      <div className="flex h-[112px] w-full items-center justify-center">
        <svg
          className="h-[106px] w-[106px] rounded-full drop-shadow-[0_5px_9px_rgba(24,34,56,0.28)]"
          viewBox="0 0 120 120"
          role="img"
          aria-label={`Κέρμα ${value} ευρώ`}
        >
          <defs>
            <radialGradient id={ringId} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor={ringLight} />
              <stop offset="58%" stopColor={ringMid} />
              <stop offset="100%" stopColor={ringDark} />
            </radialGradient>
            <radialGradient id={coreId} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor={coreLight} />
              <stop offset="55%" stopColor={coreMid} />
              <stop offset="100%" stopColor={coreDark} />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="57" fill={`url(#${ringId})`} stroke={ringDark} strokeWidth="2" />
          <circle
            cx="60"
            cy="60"
            r="53.5"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="1.5 2"
          />
          {stars}
          <circle cx="60" cy="60" r="39" fill={`url(#${coreId})`} stroke={coreDark} strokeWidth="1.8" />
          <circle cx="60" cy="60" r="36.5" fill="none" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.9" />
          <path
            d="M62 28c6 2 12 7 13 13 1 5-4 8-3 13 1 4 6 6 5 11-1 6-7 11-12 13-4 1-7-3-10-1-3 2-3 7-7 6-4-1-6-7-4-12 2-5 6-8 6-13 0-5-5-9-3-14 2-6 9-18 15-16z"
            fill={coreDark}
            opacity="0.22"
          />
          <path
            d="M56 26v68M63 26v68M70 28v64"
            stroke={coreDark}
            strokeOpacity="0.24"
            strokeWidth="1"
          />
          <text
            x="43"
            y="71"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="38"
            fontWeight="700"
            fill="#1e293b"
            stroke="#ffffff"
            strokeWidth="0.6"
            strokeOpacity="0.6"
          >
            {value}
          </text>
          <text
            x="74"
            y="61"
            textAnchor="middle"
            fontFamily="Nunito, sans-serif"
            fontSize="11"
            fontWeight="900"
            letterSpacing="0.5"
            fill="#1e293b"
          >
            EURO
          </text>
        </svg>
      </div>
    );
  }

  const theme = NOTE_THEMES[value];
  const bgId = `euro-bg-${value}-${uid}`;
  const holoId = `euro-holo-${value}-${uid}`;
  const emId = `euro-em-${value}-${uid}`;

  return (
    <div className="flex h-[112px] w-full items-center justify-center">
      <svg
        className="h-[102px] w-[196px] max-w-full rounded-[7px] border border-slate-900/15 shadow-[0_5px_12px_rgba(24,34,56,0.22)]"
        viewBox="0 0 220 114"
        role="img"
        aria-label={`Χαρτονόμισμα ${value} ευρώ`}
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.bg1} />
            <stop offset="52%" stopColor={theme.bg2} />
            <stop offset="100%" stopColor={theme.bg3} />
          </linearGradient>
          <linearGradient id={holoId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.9" />
            <stop offset="35%" stopColor="#bae6fd" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#fde68a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id={emId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="50%" stopColor={theme.emerald} />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>

        <rect x="1.5" y="1.5" width="217" height="111" rx="7" fill={`url(#${bgId})`} stroke={theme.accent} strokeWidth="2" />
        <rect x="6" y="6" width="208" height="102" rx="4" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1" />

        <rect x="14" y="13" width="26" height="17" rx="1.5" fill="#1e3a8a" />
        <circle cx="27" cy="21.5" r="5" fill="none" stroke="#facc15" strokeWidth="1.3" strokeDasharray="1.3 1.3" />
        <text x="45" y="21" fontFamily="Nunito, sans-serif" fontSize="6.2" fontWeight="900" fill={theme.accent}>
          BCE ECB ЕЦБ EZB EKP
        </text>
        <text x="45" y="28" fontFamily="Nunito, sans-serif" fontSize="5.5" fontWeight="800" fill={theme.arch}>
          ΕΚΤ EKB BĊE EBC
        </text>

        <g fill={theme.arch} opacity="0.32">
          <path d="M84 94V52c0-15 11-26 26-26s26 11 26 26v42h-11V54c0-9-6-15-15-15s-15 6-15 15v40H84z" />
          <path d="M98 94V58c0-7 5-12 12-12s12 5 12 12v36H98z" />
          <rect x="76" y="92" width="68" height="5" rx="1" />
        </g>

        <rect x="178" y="8" width="18" height="98" fill={`url(#${holoId})`} opacity="0.82" />
        <circle cx="187" cy="34" r="6" fill="none" stroke="#ffffff" strokeWidth="1.2" />
        <text x="187" y="37" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="8" fontWeight="900" fill={theme.accent}>
          €
        </text>
        <circle cx="187" cy="78" r="6" fill="none" stroke="#ffffff" strokeWidth="1.2" />
        <text x="187" y="81" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="7" fontWeight="900" fill={theme.accent}>
          {value}
        </text>

        <text
          x="208"
          y="34"
          textAnchor="end"
          fontFamily="Nunito, sans-serif"
          fontSize="24"
          fontWeight="900"
          fill={theme.accent}
          stroke="#ffffff"
          strokeWidth="0.6"
        >
          {value}
        </text>

        <text
          x="15"
          y="96"
          fontFamily="Nunito, sans-serif"
          fontSize="30"
          fontWeight="900"
          fill={`url(#${emId})`}
          stroke="#ffffff"
          strokeWidth="0.7"
        >
          {value}
        </text>
        <text x="64" y="86" fontFamily="Nunito, sans-serif" fontSize="11" fontWeight="900" fill={theme.accent}>
          EURO
        </text>
        <text x="64" y="97" fontFamily="Nunito, sans-serif" fontSize="10" fontWeight="900" fill={theme.arch}>
          ΕΥΡΩ • ЕВРО
        </text>
      </svg>
    </div>
  );
}
