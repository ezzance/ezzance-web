import type { PerfumeProduct } from '@/lib/store-data';
import { cn } from '@/lib/utils';

interface PerfumeBottleVisualProps {
  style?: PerfumeProduct['bottleStyle'];
  brandTitle?: string;
  subtitle?: string;
  sizeLabel?: string;
  variant?: 'hero' | 'card' | 'limited' | 'compact';
  className?: string;
}

/**
 * Photorealistic luxury perfume flacon artwork tuned for warm ivory & cream-beige
 * surfaces (#F7EEE4 / #F1D8BB / #B47C47 / #583113).
 */
export function PerfumeBottleVisual({
  style = {
    glassColor: '#8B562A',
    liquidColor: '#B47C47',
    capColor: '#583113',
    labelBg: '#F7EEE4',
    labelText: '#583113',
    shape: 'atelier',
  },
  brandTitle = 'EZZANCE',
  subtitle = 'EAU DE PARFUM',
  sizeLabel = '50 ml | 1.7 FL.OZ',
  variant = 'card',
  className,
}: PerfumeBottleVisualProps) {
  const isTilted = variant === 'hero';
  const uid = `${style.shape}-${variant}-${brandTitle.replace(/\s+/g, '')}`;

  return (
    <div
      className={cn(
        'relative flex items-center justify-center select-none',
        variant === 'hero' && 'h-full w-full',
        variant === 'card' && 'h-48 w-full sm:h-52',
        variant === 'limited' && 'h-64 w-full sm:h-72',
        variant === 'compact' && 'h-20 w-20',
        className,
      )}
    >
      {/* Warm tan ambient studio halo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-4 rounded-full opacity-75 blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(241,216,187,0.95) 0%, rgba(180,124,71,0.35) 55%, transparent 80%)',
        }}
      />

      <svg
        viewBox="0 0 260 320"
        className={cn(
          'relative z-10 h-full w-auto max-w-full drop-shadow-[0_18px_28px_rgba(88,49,19,0.28)] transition-transform duration-500',
          isTilted && '-rotate-[16deg] scale-105',
        )}
        role="img"
        aria-label={`${brandTitle} perfume flacon`}
      >
        <defs>
          <linearGradient id={`glass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={style.glassColor} stopOpacity="0.95" />
            <stop offset="48%" stopColor={style.liquidColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#583113" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id={`liquid-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#F1D8BB" stopOpacity="0.92" />
            <stop offset="45%" stopColor={style.liquidColor} stopOpacity="0.96" />
            <stop offset="100%" stopColor="#583113" stopOpacity="0.98" />
          </linearGradient>

          <linearGradient id={`cap-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3F220C" />
            <stop offset="32%" stopColor={style.capColor} />
            <stop offset="55%" stopColor="#B47C47" />
            <stop offset="80%" stopColor={style.capColor} />
            <stop offset="100%" stopColor="#3F220C" />
          </linearGradient>

          <linearGradient id={`collar-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#583113" />
            <stop offset="30%" stopColor="#F1D8BB" />
            <stop offset="55%" stopColor="#B47C47" />
            <stop offset="85%" stopColor="#F7EEE4" />
            <stop offset="100%" stopColor="#583113" />
          </linearGradient>

          <linearGradient id={`label-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={style.labelBg} />
            <stop offset="100%" stopColor={style.labelBg} stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id={`shine-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFBF7" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#FFFBF7" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFFBF7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Warm ground shadow */}
        <ellipse cx="130" cy="296" rx="72" ry="10" fill="#583113" opacity="0.22" />

        {/* Wooden / warm tan cap */}
        {style.shape === 'cylinder' ? (
          <rect
            x="98"
            y="22"
            width="64"
            height="46"
            rx="10"
            fill={`url(#cap-${uid})`}
            stroke="#B47C47"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />
        ) : (
          <path
            d="M86 24 C86 18, 174 18, 174 24 L168 68 L92 68 Z"
            fill={`url(#cap-${uid})`}
            stroke="#B47C47"
            strokeOpacity="0.5"
            strokeWidth="1.2"
          />
        )}

        {/* Wood grain texture on cap */}
        <line x1="106" y1="24" x2="104" y2="66" stroke="#F1D8BB" strokeOpacity="0.25" strokeWidth="1.4" />
        <line x1="126" y1="22" x2="126" y2="66" stroke="#3F220C" strokeOpacity="0.35" strokeWidth="1.5" />
        <line x1="148" y1="24" x2="150" y2="66" stroke="#F1D8BB" strokeOpacity="0.22" strokeWidth="1.2" />

        {/* Atomizer neck & collar */}
        <rect x="108" y="68" width="44" height="16" rx="2" fill={`url(#collar-${uid})`} />
        <rect
          x="102"
          y="82"
          width="56"
          height="9"
          rx="2"
          fill={`url(#collar-${uid})`}
          stroke="#583113"
          strokeWidth="0.8"
        />

        {/* Glass flacon body */}
        {style.shape === 'cylinder' ? (
          <rect
            x="64"
            y="91"
            width="132"
            height="188"
            rx="28"
            fill={`url(#glass-${uid})`}
            stroke="#583113"
            strokeOpacity="0.35"
            strokeWidth="1.8"
          />
        ) : (
          <rect
            x="56"
            y="91"
            width="148"
            height="190"
            rx="16"
            fill={`url(#glass-${uid})`}
            stroke="#583113"
            strokeOpacity="0.35"
            strokeWidth="1.8"
          />
        )}

        {/* Inner golden-amber fragrance liquid */}
        <rect
          x={style.shape === 'cylinder' ? '74' : '67'}
          y="102"
          width={style.shape === 'cylinder' ? '112' : '126'}
          height="164"
          rx={style.shape === 'cylinder' ? '20' : '10'}
          fill={`url(#liquid-${uid})`}
          stroke="#F7EEE4"
          strokeOpacity="0.45"
          strokeWidth="1"
        />

        {/* Atomizer dip tube */}
        <line
          x1="130"
          y1="91"
          x2="136"
          y2="258"
          stroke="#FFFBF7"
          strokeOpacity="0.4"
          strokeWidth="1.6"
        />

        {/* Specular highlight */}
        <rect
          x={style.shape === 'cylinder' ? '72' : '64'}
          y="98"
          width="24"
          height="172"
          rx="8"
          fill={`url(#shine-${uid})`}
        />

        {/* Glass base */}
        <rect
          x={style.shape === 'cylinder' ? '72' : '64'}
          y="262"
          width={style.shape === 'cylinder' ? '116' : '132'}
          height="12"
          rx="4"
          fill="#F1D8BB"
          opacity="0.38"
        />

        {/* Embossed Atelier Label */}
        <rect
          x="78"
          y="128"
          width="104"
          height="104"
          rx="4"
          fill={`url(#label-${uid})`}
          stroke="#B47C47"
          strokeWidth="1.5"
        />
        <rect
          x="83"
          y="133"
          width="94"
          height="94"
          rx="2"
          fill="none"
          stroke={style.labelText}
          strokeOpacity="0.4"
          strokeWidth="0.9"
        />

        <text
          x="130"
          y="165"
          textAnchor="middle"
          fill={style.labelText}
          fontSize="13.5"
          fontWeight="600"
          letterSpacing="3.8"
          style={{ fontFamily: 'var(--font-sans)' }}
        >
          {brandTitle}
        </text>

        <line
          x1="100"
          y1="176"
          x2="160"
          y2="176"
          stroke={style.labelText}
          strokeOpacity="0.35"
          strokeWidth="0.8"
        />

        <text
          x="130"
          y="196"
          textAnchor="middle"
          fill={style.labelText}
          fontSize="7.2"
          fontWeight="600"
          letterSpacing="2.2"
          opacity="0.88"
        >
          {subtitle}
        </text>
        <text
          x="130"
          y="211"
          textAnchor="middle"
          fill={style.labelText}
          fontSize="6.4"
          letterSpacing="1.2"
          opacity="0.72"
        >
          {sizeLabel}
        </text>
      </svg>
    </div>
  );
}
