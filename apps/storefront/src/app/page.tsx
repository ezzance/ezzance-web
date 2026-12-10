'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useStore } from '@/context/store-context';
import { notify } from '@/lib/notify';
import { ProductCard } from '@/components/product-card';

export interface HeroSlideBanner {
  id?: string;
  slot: string;
  number: string;
  title?: string;
  ctaHref: string;
  imageUrl?: string;
  mobileImageUrl?: string;
}

export interface ShowcaseCategory {
  id?: string;
  slug: string;
  name: string;
  shortName?: string;
  imageUrl?: string | null;
}

export default function HomePage() {
  const { products: catalogProducts, categories: dbCategories, catalogLoading } = useStore();
  const [heroSlides, setHeroSlides] = useState<HeroSlideBanner[]>([]);
  const [bannersLoading, setBannersLoading] = useState(true);
  const [communityUrl, setCommunityUrl] = useState('');
  const showcaseCategories: ShowcaseCategory[] = dbCategories.slice(0, 6);
  const categoriesLoading = catalogLoading;
  const [heroIndex, setHeroIndex] = useState(0);
  const [railOffset, setRailOffset] = useState(0);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Fetch Admin-configured Homepage Hero Banners strictly from NestJS API
  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

    void fetch(`${apiBase}/cms/banners`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          payload: {
            data?: Array<{
              id: string;
              slot: string;
              title?: string;
              ctaHref?: string;
              imageUrl?: string;
              mobileImageUrl?: string;
              isActive?: boolean;
              sortOrder?: number;
            }>;
          } | null,
        ) => {
          const rows =
            payload?.data?.filter(
              (b) =>
                b.isActive !== false &&
                Boolean((b.imageUrl && b.imageUrl.trim()) || (b.mobileImageUrl && b.mobileImageUrl.trim())),
            ) ?? [];
          const mapped: HeroSlideBanner[] = rows.map((row, idx) => ({
            id: row.id,
            slot: row.slot,
            number: String(idx + 1).padStart(2, '0'),
            title: row.title || '',
            ctaHref: row.ctaHref || '/shop',
            imageUrl: row.imageUrl ?? '',
            mobileImageUrl: row.mobileImageUrl ?? '',
          }));
          setHeroSlides(mapped);
        },
      )
      .catch(() => {
        setHeroSlides([]);
      })
      .finally(() => {
        setBannersLoading(false);
      });

    void fetch(`${apiBase}/settings`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { data?: { whatsappCommunityUrl?: string | null } } | null) => {
        const url = payload?.data?.whatsappCommunityUrl?.trim() ?? '';
        setCommunityUrl(url);
      })
      .catch(() => null);
  }, []);

  const currentHero = heroSlides[heroIndex] ?? heroSlides[0];
  const newArrivalCatalog = [...catalogProducts].sort(
    (a, b) => Number(b.isNewArrival) - Number(a.isNewArrival),
  );
  const featuredProducts = newArrivalCatalog.slice(railOffset, railOffset + 4);
  const bestsellerProducts = catalogProducts.filter((p) => p.isBestseller).slice(0, 4);
  const menProducts = catalogProducts.filter((p) => p.gender === 'Men').slice(0, 4);
  const womenProducts = catalogProducts.filter((p) => p.gender === 'Women').slice(0, 4);
  const unisexProducts = catalogProducts.filter((p) => p.gender === 'Unisex').slice(0, 4);

  const COLLECTION_ROWS = [
    {
      title: 'Best Sellers',
      href: '/shop?filter=bestsellers',
      items: bestsellerProducts,
    },
    {
      title: 'Men Collection',
      href: '/shop?gender=Men',
      items: menProducts,
    },
    {
      title: 'Women Collection',
      href: '/shop?gender=Women',
      items: womenProducts,
    },
    {
      title: 'Unisex Collection',
      href: '/shop?gender=Unisex',
      items: unisexProducts,
    },
  ].filter((section) => section.items.length > 0);

  const nextHero = () => {
    if (heroSlides.length > 0) setHeroIndex((i) => (i + 1) % heroSlides.length);
  };
  const prevHero = () => {
    if (heroSlides.length > 0)
      setHeroIndex((i) => (i - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleHeroTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.changedTouches[0];
    if (!touch || touchStartXRef.current === null || touchStartYRef.current === null) {
      return;
    }
    const deltaX = touch.clientX - touchStartXRef.current;
    const deltaY = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    // Horizontal swipe threshold (40px) with horizontal dominance
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        nextHero();
      } else {
        prevHero();
      }
    }
  };

  const nextRail = () =>
    setRailOffset((o) => (o + 1 > catalogProducts.length - 4 ? 0 : o + 1));
  const prevRail = () =>
    setRailOffset((o) => (o - 1 < 0 ? Math.max(0, catalogProducts.length - 4) : o - 1));

  const desktopBgUrl =
    currentHero?.imageUrl?.trim() || currentHero?.mobileImageUrl?.trim() || '';
  const mobileBgUrl =
    currentHero?.mobileImageUrl?.trim() || currentHero?.imageUrl?.trim() || '';

  return (
    <main className="overflow-x-hidden bg-background text-foreground">
      {/* =====================================================================
          SECTION 1: FULL-BLEED HERO BANNER (Strictly API-driven)
          ===================================================================== */}
      <section
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
        className="relative isolate touch-pan-y overflow-hidden border-b border-border bg-[#0D0906] text-[#F7EEE4] md:min-h-[460px] lg:min-h-[520px]"
      >
        {bannersLoading ? (
          <div className="h-[180px] w-full animate-pulse bg-[#1A120B] md:h-[460px] lg:h-[520px]" />
        ) : currentHero && (desktopBgUrl || mobileBgUrl) ? (
          <Link
            href={currentHero.ctaHref || '/shop'}
            aria-label={currentHero.title || 'Explore Featured Banner'}
            className="block w-full md:h-[460px] lg:h-[520px]"
          >
            {/* Mobile Banner Image (<md): 30% of viewport height */}
            <img
              src={mobileBgUrl}
              alt={currentHero.title || 'Ezzance Hero Banner'}
              className="block h-[30dvh] w-full object-cover md:hidden"
            />
            {/* Desktop Banner Image (md+) */}
            <img
              src={desktopBgUrl}
              alt={currentHero.title || 'Ezzance Hero Banner'}
              className="hidden h-full w-full object-cover md:block"
            />
          </Link>
        ) : (
          <div className="flex h-[220px] w-full flex-col items-center justify-center px-4 text-center md:h-[460px] lg:h-[520px]">
            <p className="text-sm font-semibold text-[#D8AD66]">
              No active hero banners configured
            </p>
            <p className="mt-1 text-xs text-[#C8B9A8]">
              Upload a banner image in Admin &rarr; Homepage Banners.
            </p>
          </div>
        )}

        {/* Mobile Slide Dots Overlay */}
        {heroSlides.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex items-center justify-center gap-2 md:hidden">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.slot + idx}
                type="button"
                onClick={() => setHeroIndex(idx)}
                aria-label={`View hero slide ${idx + 1}`}
                className={`pointer-events-auto h-1.5 rounded-full transition-all ${idx === heroIndex
                  ? 'w-7 bg-[#D8AD66]'
                  : 'w-5 bg-[#F7EEE4]/40 hover:bg-[#F7EEE4]/70'
                  }`}
              />
            ))}
          </div>
        )}

        {/* Desktop Slide Indicator Controls Overlay */}
        {heroSlides.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 mx-auto hidden max-w-7xl items-center justify-end gap-8 px-6 md:flex lg:px-8">
            <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-[#120D08]/65 px-4 py-1.5 text-xs font-semibold backdrop-blur-xs">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.slot + idx}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className="inline-flex items-center gap-2 text-[#F7EEE4]/55 hover:text-[#F7EEE4]"
                >
                  <span
                    className={
                      idx === heroIndex
                        ? 'font-bold text-[#F7EEE4]'
                        : 'text-[#F7EEE4]/45'
                    }
                  >
                    {slide.number}
                  </span>
                  {idx === heroIndex && (
                    <span className="inline-block h-0.5 w-8 bg-[#D8AD66]" />
                  )}
                </button>
              ))}
            </div>

            <div className="pointer-events-auto flex items-center gap-2.5">
              <button
                type="button"
                onClick={prevHero}
                aria-label="Previous hero slide"
                className="inline-flex size-9 items-center justify-center rounded-full border border-[#D8AD66]/55 bg-[#120D08]/60 text-[#F7EEE4] backdrop-blur-xs transition-colors hover:border-[#D8AD66] hover:bg-[#D8AD66] hover:text-[#1D1209]"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={nextHero}
                aria-label="Next hero slide"
                className="inline-flex size-9 items-center justify-center rounded-full border border-[#D8AD66]/55 bg-[#120D08]/60 text-[#F7EEE4] backdrop-blur-xs transition-colors hover:border-[#D8AD66] hover:bg-[#D8AD66] hover:text-[#1D1209]"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          CATEGORY SHOWCASE STRIP (Right after Hero Slider, strictly from API)
         ===================================================================== */}
      <section className="border-b border-border bg-background py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {categoriesLoading ? (
            <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:grid-cols-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="flex flex-col items-center">
                  <div className="aspect-[4/4.2] w-full animate-pulse rounded-2xl border border-border/50 bg-accent/50" />
                  <div className="mt-3 h-4 w-20 animate-pulse rounded bg-accent/50" />
                </div>
              ))}
            </div>
          ) : showcaseCategories.length > 0 ? (
            <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:grid-cols-6">
              {showcaseCategories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-b from-accent/45 via-card to-accent/65 shadow-2xs transition-all duration-300 group-hover:-translate-y-1 group-hover:border-secondary group-hover:shadow-card">
                    {cat.imageUrl ? (
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-4 text-xs text-muted-foreground">
                        No Image
                      </div>
                    )}
                  </div>
                  <span className="mt-3 text-center text-xs font-medium text-foreground transition-colors group-hover:text-secondary sm:text-sm">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              No active categories available from API.
            </p>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: NEW ARRIVALS (Clean Title + Product Cards)
         ===================================================================== */}
      <section className="relative border-b border-border bg-background py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">
              New Arrivals
            </h2>

            <Link
              href="/shop?filter=new"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-secondary sm:text-sm"
            >
              Show all
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Product Cards Grid with Left/Right Carousel Controls */}
          <div className="relative mt-6">
            <button
              type="button"
              onClick={prevRail}
              aria-label="Previous fragrances"
              className="absolute -left-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-primary shadow-card transition-colors hover:bg-primary hover:text-primary-foreground xl:inline-flex"
            >
              <ArrowLeft className="size-4" />
            </button>

            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <button
              type="button"
              onClick={nextRail}
              aria-label="Next fragrances"
              className="absolute -right-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-primary shadow-card transition-colors hover:bg-primary hover:text-primary-foreground xl:inline-flex"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>

          {/* Mobile / Tablet Carousel Pagination Buttons */}
          <div className="mt-6 flex items-center justify-between xl:hidden">
            <Link
              href="/shop"
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              View All {catalogProducts.length} Fragrances →
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevRail}
                aria-label="Previous products"
                className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={nextRail}
                aria-label="Next products"
                className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTIONS 3+: BEST SELLERS, MEN, WOMEN & UNISEX COLLECTIONS
          Each displays 2 cards per row on mobile, 4 in a row on desktop (max 4),
          and hides completely if the category has 0 items.
         ===================================================================== */}
      {COLLECTION_ROWS.map((section) => (
        <section
          key={section.title}
          className="border-b border-border bg-background py-10 sm:py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">
                {section.title}
              </h2>
              <Link
                href={section.href}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-secondary sm:text-sm"
              >
                Show all
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {section.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* =====================================================================
          SECTION 5: JOIN OUR COMMUNITY
         ===================================================================== */}
      <section className="border-t border-border bg-accent/55 py-8 sm:py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border bg-card px-5 py-7 text-center shadow-soft sm:rounded-3xl sm:px-10 sm:py-11">
            <h2 className="font-display text-2xl font-semibold text-primary sm:text-4xl">
              Join Our Community
            </h2>

            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted-foreground sm:mt-3 sm:text-sm">
              Get pre-launch updates, early drops, and exclusive offer prices.
            </p>

            <div className="mt-5 sm:mt-6">
              {communityUrl ? (
                <a
                  href={communityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-soft transition-all hover:bg-secondary active:scale-[0.98] sm:h-12 sm:w-auto sm:text-sm"
                >
                  <span>Join Community</span>
                  <ArrowRight className="size-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => notify.info('Community invite link will be available shortly.')}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-7 text-xs font-semibold text-primary-foreground shadow-soft transition-all hover:bg-secondary active:scale-[0.98] sm:h-12 sm:w-auto sm:text-sm"
                >
                  <span>Join Community</span>
                  <ArrowRight className="size-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Story Video / Atelier Modal */}
      {storyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-xl rounded-2xl border border-border bg-card p-6 shadow-elevated sm:p-8">
            <button
              type="button"
              onClick={() => setStoryModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-primary hover:bg-accent"
            >
              <X className="size-4" />
            </button>

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
              Ezzance Signature Atelier
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-primary sm:text-3xl">
              The Art of Sculpting Inspired Icons
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Every Ezzance creation begins with rare botanical absolutes sourced from Grasse,
              Calabria, Mysore, and Assam. We blend our fragrances at Extrait and Eau de Parfum
              strengths, allowing each bottle to macerate in temperature-controlled vaults so
              top, heart, and base notes unfold seamlessly on your skin.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/about"
                onClick={() => setStoryModalOpen(false)}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-secondary"
              >
                Read Full Atelier Story
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/shop"
                onClick={() => setStoryModalOpen(false)}
                className="inline-flex h-11 items-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-primary hover:bg-accent"
              >
                Browse Fragrances
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
