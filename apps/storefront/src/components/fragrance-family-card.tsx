import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { FragranceFamily } from '@/lib/store-data';
import { cn } from '@/lib/utils';

function FamilyArtwork({ slug }: { slug: FragranceFamily['slug'] }) {
  switch (slug) {
    case 'fresh-citrus':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full object-cover" aria-hidden>
          <defs>
            <radialGradient id="citrus-light" cx="65%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#F7EEE4" />
              <stop offset="52%" stopColor="#F1D8BB" />
              <stop offset="100%" stopColor="#B47C47" />
            </radialGradient>
          </defs>
          <rect width="240" height="160" fill="url(#citrus-light)" />
          <circle cx="155" cy="72" r="44" fill="#B47C47" stroke="#583113" strokeOpacity="0.4" strokeWidth="2.5" />
          <circle cx="155" cy="72" r="37" fill="#F1D8BB" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="155"
              y1="72"
              x2={155 + 35 * Math.cos((deg * Math.PI) / 180)}
              y2={72 + 35 * Math.sin((deg * Math.PI) / 180)}
              stroke="#583113"
              strokeOpacity="0.45"
              strokeWidth="1.6"
            />
          ))}
          <circle cx="155" cy="72" r="5" fill="#583113" />
          <ellipse cx="95" cy="105" rx="34" ry="17" transform="rotate(-24 95 105)" fill="#583113" opacity="0.25" />
        </svg>
      );
    case 'floral':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full object-cover" aria-hidden>
          <defs>
            <radialGradient id="floral-light" cx="60%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#FFFBF7" />
              <stop offset="55%" stopColor="#F1D8BB" />
              <stop offset="100%" stopColor="#C99563" />
            </radialGradient>
          </defs>
          <rect width="240" height="160" fill="url(#floral-light)" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="148"
              cy="74"
              rx="36"
              ry="19"
              transform={`rotate(${deg} 148 74)`}
              fill="#FFFBF7"
              stroke="#B47C47"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="148" cy="74" r="11" fill="#B47C47" />
          <circle cx="148" cy="74" r="5" fill="#583113" />
        </svg>
      );
    case 'woody':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full object-cover" aria-hidden>
          <defs>
            <linearGradient id="wood-light" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F1D8BB" />
              <stop offset="55%" stopColor="#B47C47" />
              <stop offset="100%" stopColor="#7C4921" />
            </linearGradient>
          </defs>
          <rect width="240" height="160" fill="url(#wood-light)" />
          <path
            d="M0 32 Q70 12 140 38 T240 28 M0 66 Q85 42 155 70 T240 58 M0 100 Q75 78 160 102 T240 94"
            fill="none"
            stroke="#583113"
            strokeOpacity="0.35"
            strokeWidth="2.8"
          />
        </svg>
      );
    case 'oud':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full object-cover" aria-hidden>
          <defs>
            <radialGradient id="oud-light" cx="55%" cy="42%" r="72%">
              <stop offset="0%" stopColor="#F1D8BB" />
              <stop offset="48%" stopColor="#B47C47" />
              <stop offset="100%" stopColor="#583113" />
            </radialGradient>
          </defs>
          <rect width="240" height="160" fill="url(#oud-light)" />
          <path
            d="M40 116 C78 46, 134 36, 206 74 C172 108, 120 130, 40 116 Z"
            fill="#583113"
            fillOpacity="0.82"
            stroke="#F7EEE4"
            strokeOpacity="0.5"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'oriental':
    default:
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full object-cover" aria-hidden>
          <defs>
            <radialGradient id="amber-light" cx="62%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#FFFBF7" />
              <stop offset="42%" stopColor="#F1D8BB" />
              <stop offset="85%" stopColor="#B47C47" />
              <stop offset="100%" stopColor="#7A4820" />
            </radialGradient>
          </defs>
          <rect width="240" height="160" fill="url(#amber-light)" />
          <polygon
            points="145,24 195,55 182,115 122,122 98,72"
            fill="#B47C47"
            fillOpacity="0.78"
            stroke="#583113"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <polygon
            points="145,24 172,72 122,122 98,72"
            fill="#F7EEE4"
            fillOpacity="0.45"
          />
        </svg>
      );
  }
}

export function FragranceFamilyCard({
  family,
  compact = false,
}: {
  family: FragranceFamily;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/collections/${family.slug}`}
      className={cn(
        'group relative isolate flex overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-card',
        compact
          ? 'aspect-[4/4.6] flex-col justify-end p-3'
          : 'aspect-[16/11] flex-col justify-end p-4 sm:p-5',
      )}
    >
      <div className="absolute inset-0 -z-10 transition-transform duration-500 group-hover:scale-110">
        <FamilyArtwork slug={family.slug} />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-[#F7EEE4] via-[#F7EEE4]/65 to-transparent"
      />

      <div className="flex items-center justify-between gap-2">
        <div>
          <h3
            className={cn(
              'font-display font-semibold text-primary transition-colors group-hover:text-secondary',
              compact ? 'text-sm' : 'text-base sm:text-lg',
            )}
          >
            {compact ? family.shortName : family.name}
          </h3>
          {!compact && (
            <p className="mt-0.5 line-clamp-1 text-xs font-medium text-muted-foreground">
              {family.productCount} Scents
            </p>
          )}
        </div>

        {!compact && (
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowRight className="size-3.5" />
          </span>
        )}
      </div>
    </Link>
  );
}
