'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  Globe,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/context/store-context';
import { SUPPORTED_COUNTRIES, type CountryCode } from '@/lib/store-data';
import { cn } from '@/lib/utils';

// Social links matching reference top bar
const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95C18.05 21.45 22 17.19 22 12z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    ),
  },
  {
    name: 'TikTok',
    href: 'https://tiktok.com',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.68 6.34 6.34 0 0 0 9.35 22a6.33 6.33 0 0 0 6.34-6.32V9.32a8.16 8.16 0 0 0 4.9 1.62V7.5a4.85 4.85 0 0 1-1-.81z" />
      </svg>
    ),
  },
  {
    name: 'X',
    href: 'https://x.com',
    icon: (
      <svg className="size-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

type NavCategoryItem = {
  href: string;
  label: string;
  hasDropdown?: boolean;
  children?: Array<{ href: string; label: string }>;
};

export function SiteHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    categories,
    country,
    setCountryCode,
    cartCount,
    wishlist,
    subtotal,
    formatPrice,
    openCart,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [perfumesDropdownOpen, setPerfumesDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const navCategories: NavCategoryItem[] = [
    { href: '/', label: 'Home' },
    ...categories.map((cat): NavCategoryItem => {
      if (cat.slug === 'perfumes') {
        return {
          href: `/shop?category=${cat.slug}`,
          label: cat.name,
          hasDropdown: true,
          children: [
            { href: `/shop?category=${cat.slug}`, label: `All ${cat.name}` },
            { href: `/shop?category=${cat.slug}&gender=Men`, label: 'Men Perfume' },
            { href: `/shop?category=${cat.slug}&gender=Women`, label: 'Women Perfume' },
            { href: `/shop?category=${cat.slug}&gender=Unisex`, label: 'Unisex Perfume' },
          ],
        };
      }
      return {
        href: `/shop?category=${cat.slug}`,
        label: cat.name,
      };
    }),
    { href: '/contact', label: 'Contact' },
  ];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/shop');
    }
  };

  const handleMouseEnter = () => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setPerfumesDropdownOpen(true);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setPerfumesDropdownOpen(false);
    }, 150);
  };

  const currentCategory = searchParams.get('category');
  const currentGender = searchParams.get('gender');

  const isLinkActive = (href: string) => {
    if (href === '/') {
      return pathname === '/' && !searchParams.toString();
    }
    if (href.startsWith('/shop?')) {
      const urlParams = new URLSearchParams(href.split('?')[1]);
      const cat = urlParams.get('category');
      const gen = urlParams.get('gender');
      const fil = urlParams.get('filter');

      if (fil && searchParams.get('filter') === fil) return true;
      if (cat && currentCategory === cat) {
        if (gen) return currentGender === gen;
        return !currentGender;
      }
      return false;
    }
    return pathname === href;
  };

  return (
    <>
      {/* 1. Top Announcement Bar */}
      <div className="border-b border-primary/10 bg-primary text-primary-foreground text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 py-2 sm:gap-4 sm:px-6 lg:px-8">
          {/* Social Icons (left, desktop) */}
          <div className="hidden items-center gap-3 md:flex">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Follow on ${s.name}`}
                className="opacity-80 transition-opacity hover:opacity-100"
              >
                {s.icon}
              </a>
            ))}
          </div>

          {/* Mobile: Smooth auto-scrolling announcement ticker */}
          <div className="relative min-w-0 flex-1 overflow-hidden sm:hidden">
            <div className="animate-announcement-marquee items-center gap-6 whitespace-nowrap text-[11px] font-medium tracking-wide">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="size-3 shrink-0 text-secondary" />
                Buy 2 Get 1 Free — Limited Time! &bull; Free delivery on orders above{' '}
                <strong>{formatPrice(country.freeShippingThreshold)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                <Sparkles className="size-3 shrink-0 text-secondary" />
                Buy 2 Get 1 Free — Limited Time! &bull; Free delivery on orders above{' '}
                <strong>{formatPrice(country.freeShippingThreshold)}</strong>
              </span>
            </div>
          </div>

          {/* Desktop: Centered static announcement */}
          <p className="mx-auto hidden items-center justify-center gap-2 truncate text-center text-xs font-medium tracking-wide sm:flex">
            <Sparkles className="size-3.5 shrink-0 text-secondary" />
            <span>
              Buy 2 Get 1 Free — Limited Time! &bull; Free delivery on orders above{' '}
              <strong>{formatPrice(country.freeShippingThreshold)}</strong>
            </span>
          </p>

          {/* Country & Currency Switcher + Track Order (Right) */}
          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/track-order"
              className="hidden text-[11px] font-medium opacity-80 transition-opacity hover:opacity-100 sm:inline"
            >
              Track Order
            </Link>

            <label className="relative inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-2 py-0.5 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/20 sm:gap-1.5 sm:px-2.5">
              <Globe className="size-3 shrink-0 text-secondary" />
              <span className="whitespace-nowrap sm:hidden">
                {country.code} · {country.currency}
              </span>
              <span className="hidden whitespace-nowrap sm:inline">
                {country.flag} {country.name} ({country.currency})
              </span>
              <ChevronDown className="size-3 shrink-0 text-secondary" />
              <select
                aria-label="Select country and currency"
                value={country.code}
                onChange={(e) => setCountryCode(e.target.value as CountryCode)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              >
                {SUPPORTED_COUNTRIES.map((c) => (
                  <option
                    key={c.code}
                    value={c.code}
                    className="bg-card text-foreground"
                  >
                    {c.flag} {c.name} ({c.currency})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* 2. Main Sticky Header Container */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        {/* Main Header Row: Logo | Search Bar | User & Cart */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:gap-6 sm:px-6 lg:px-8">
          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-primary hover:border-secondary lg:hidden"
          >
            <Menu className="size-5" />
          </button>

          {/* Brand Logo (Left) */}
          <Link
            href="/"
            className="group flex items-center focus:outline-none"
          >
            <img
              src="/images/logo.png"
              alt="Ezzance Perfume Fragrance"
              className="h-10 w-auto object-contain sm:h-12"
            />
          </Link>

          {/* Search Bar (Center - Prominent as in reference) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden flex-1 max-w-xl mx-4 sm:flex items-center"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for perfumes, oils, body mists, notes..."
                className="h-11 w-full rounded-full border border-border bg-card/80 pl-11 pr-10 text-xs sm:text-sm text-foreground shadow-2xs transition-all placeholder:text-muted-foreground/70 focus:border-primary focus:bg-card focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </form>

          {/* Actions (Right): Account button + Wishlist + Cart button */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Wishlist Link */}
            <Link
              href="/shop?filter=wishlist"
              aria-label="Saved fragrances"
              className="relative hidden size-10 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:border-secondary hover:bg-accent sm:inline-flex"
            >
              <Heart className="size-4" />
              {wishlist.length > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-secondary text-[10px] font-bold text-secondary-foreground shadow-xs">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Account Icon Button (Desktop only; mobile uses sidebar drawer) */}
            <Link
              href="/account"
              aria-label="Customer account"
              className="hidden size-10 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:border-secondary hover:bg-accent lg:inline-flex"
            >
              <User className="size-4" />
            </Link>

            {/* Cart Pill Button (quantity only, opens right-side drawer) */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-soft transition-all hover:bg-primary/90 hover:shadow-card"
            >
              <ShoppingBag className="size-4 text-primary-foreground" />
              <span>{cartCount}</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Row (Visible on small screens below top row) */}
        <div className="border-t border-border/60 px-4 py-2 sm:hidden">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search perfumes, mists, notes..."
                className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-9 text-base text-foreground placeholder:text-sm placeholder:text-muted-foreground/70 focus:border-secondary focus:outline-none"
              />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </form>
        </div>

        {/* 3. Below Header: Navlinks Row (Desktop only — mobile uses hamburger drawer) */}
        <div className="hidden border-t border-border bg-background lg:block">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav
              aria-label="Category Navigation"
              className="no-scrollbar flex items-center justify-start lg:justify-center gap-1 overflow-x-auto lg:overflow-visible py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              {navCategories.map((cat) => {
                const active = isLinkActive(cat.href);

                if (cat.hasDropdown) {
                  return (
                    <div
                      key={cat.label}
                      className="relative"
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                    >
                      <Link
                        href={cat.href}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md px-3 py-2 transition-colors',
                          active
                            ? 'font-bold text-primary border-b-2 border-secondary'
                            : 'text-foreground/80 hover:text-primary hover:bg-accent/50',
                        )}
                      >
                        <span>{cat.label}</span>
                        <ChevronDown className="size-3.5 text-muted-foreground" />
                      </Link>

                      {/* Dropdown Menu */}
                      {perfumesDropdownOpen && (
                        <div className="hidden lg:block absolute left-0 top-full z-50 mt-0.5 w-48 rounded-xl border border-border bg-card p-1.5 shadow-elevated">
                          {cat.children?.map((sub) => (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => setPerfumesDropdownOpen(false)}
                              className={cn(
                                'block rounded-lg px-3.5 py-2 text-xs font-medium transition-colors',
                                isLinkActive(sub.href)
                                  ? 'bg-primary text-primary-foreground font-semibold'
                                  : 'text-foreground hover:bg-accent hover:text-primary',
                              )}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    className={cn(
                      'rounded-md px-3 py-2 transition-colors shrink-0',
                      active
                        ? 'font-bold text-primary border-b-2 border-secondary'
                        : 'text-foreground/80 hover:text-primary hover:bg-accent/50',
                    )}
                  >
                    {cat.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* 4. Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-primary/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-80 max-w-[85vw] flex-col justify-between overflow-y-auto border-r border-border bg-background p-6 shadow-elevated">
            <div>
              {/* Header inside drawer */}
              <div className="flex items-center justify-between border-b border-border pb-4">
                <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                  <img
                    src="/images/logo.png"
                    alt="Ezzance Perfume Fragrance"
                    className="h-10 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-primary"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Drawer Category Links */}
              <div className="mt-5">
                <p className="px-3 text-[11px] font-bold uppercase tracking-widest text-secondary">
                  Fragrance Collections
                </p>
                <nav className="mt-2 flex flex-col gap-1">
                  {navCategories.map((cat) => {
                    if (cat.hasDropdown) {
                      return (
                        <div key={cat.label} className="flex flex-col">
                          <Link
                            href={cat.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                              'flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors',
                              isLinkActive(cat.href)
                                ? 'bg-primary text-primary-foreground'
                                : 'text-foreground hover:bg-accent',
                            )}
                          >
                            <span>{cat.label}</span>
                          </Link>
                          {/* Sub-categories */}
                          <div className="ml-3 my-1 flex flex-col border-l border-border/80 pl-2">
                            {cat.children?.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                  'rounded-md px-3 py-1.5 text-xs transition-colors',
                                  isLinkActive(sub.href)
                                    ? 'font-bold text-secondary'
                                    : 'text-muted-foreground hover:text-foreground',
                                )}
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={cat.label}
                        href={cat.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          'rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors',
                          isLinkActive(cat.href)
                            ? 'bg-primary font-semibold text-primary-foreground'
                            : 'text-foreground hover:bg-accent',
                        )}
                      >
                        {cat.label}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Customer Area */}
              <div className="mt-6 border-t border-border pt-5">
                <p className="px-3 text-[11px] font-bold uppercase tracking-widest text-secondary">
                  Customer Area
                </p>
                <div className="mt-2 flex flex-col gap-1 text-sm">
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3.5 py-2 font-medium text-foreground hover:bg-accent"
                  >
                    <User className="size-4 text-primary" />
                    <span>My Account</span>
                  </Link>
                  <Link
                    href="/shop?filter=wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3.5 py-2 text-foreground hover:bg-accent flex items-center justify-between"
                  >
                    <span>Saved Fragrances</span>
                    {wishlist.length > 0 && (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-secondary-foreground">
                        {wishlist.length}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3.5 py-2 text-foreground hover:bg-accent flex items-center justify-between"
                  >
                    <span>Cart ({cartCount})</span>
                    <span className="font-semibold text-primary">{formatPrice(subtotal)}</span>
                  </Link>
                  <Link
                    href="/track-order"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg px-3.5 py-2 text-foreground hover:bg-accent"
                  >
                    Track an Order
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom info */}
            <div className="border-t border-border pt-4 text-xs text-muted-foreground">
              Shopping in <strong className="text-primary">{country.name}</strong> ({country.currency})
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
