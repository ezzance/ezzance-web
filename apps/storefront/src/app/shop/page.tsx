'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Check,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useStore } from '@/context/store-context';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

function ShopCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, categories, catalogLoading, country, wishlist } = useStore();

  const paramCategory = searchParams.get('category') ?? searchParams.get('family') ?? 'all';
  const paramGender = searchParams.get('gender') ?? 'All';
  const paramFilter = searchParams.get('filter') ?? '';
  const paramQuery = searchParams.get('q') ?? '';

  // Local filter states
  const [selectedCategory, setSelectedCategory] = useState<string>(paramCategory);
  const [selectedGender, setSelectedGender] = useState<string>(paramGender);
  const [activeFilter, setActiveFilter] = useState<string>(paramFilter);
  const [query, setQuery] = useState<string>(paramQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Lock background scroll when mobile bottom filter sheet is open
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [mobileFiltersOpen]);

  // Accordion states for filter sections
  const [openSections, setOpenSections] = useState({
    availability: true,
    price: true,
    category: true,
    gender: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Sync state when URL searchParams change (without useEffect cascading renders)
  const paramsKey = searchParams.toString();
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);
  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setSelectedCategory(paramCategory);
    setSelectedGender(paramGender);
    setActiveFilter(paramFilter);
    setQuery(paramQuery);
  }

  // Determine dynamic price bounds for currently selected country
  const catalogPrices = useMemo(() => {
    return products.map((p) => {
      const v = p.variants[1] ?? p.variants[0];
      return v?.prices[country.code]?.amount ?? 0;
    });
  }, [products, country.code]);

  const minCatalogPrice = catalogPrices.length > 0 ? Math.min(...catalogPrices, 0) : 0;
  const maxCatalogPrice = catalogPrices.length > 0 ? Math.max(...catalogPrices, 500) : 3000;

  // Dynamic Page Title & Breadcrumb label based on active selection
  const pageTitle = useMemo(() => {
    if (selectedCategory && selectedCategory !== 'all') {
      const found = categories.find((c) => c.slug === selectedCategory);
      if (found) {
        if (selectedGender !== 'All') return `${selectedGender} ${found.name}`;
        return found.name;
      }
      if (selectedCategory === 'perfumes') {
        if (selectedGender !== 'All') return `${selectedGender} Perfume`;
        return 'Perfumes';
      }
    }
    if (selectedGender !== 'All') {
      return `${selectedGender} Fragrances`;
    }
    if (activeFilter === 'bestsellers') return 'Best Sellers';
    if (activeFilter === 'new') return 'New Arrivals';
    if (activeFilter === 'limited') return 'Limited Reserve';
    if (activeFilter === 'wishlist') return 'Your Saved Fragrances';
    if (query.trim()) return `Search results for "${query.trim()}"`;
    return 'All Fragrances';
  }, [selectedCategory, selectedGender, activeFilter, query, categories]);

  // Filtered and sorted products strictly from DB
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (selectedCategory !== 'all') {
        const cat = p.categorySlug ?? p.familySlug;
        if (cat !== selectedCategory) return false;
      }

      // Gender filter
      if (selectedGender !== 'All') {
        if (p.gender !== selectedGender && p.gender !== 'Unisex') return false;
      }

      // Badges & Special tags
      if (activeFilter === 'bestsellers' && !p.isBestseller) return false;
      if (activeFilter === 'new' && !p.isNewArrival) return false;
      if (activeFilter === 'limited' && !p.isLimitedEdition) return false;
      if (activeFilter === 'wishlist' && !wishlist.includes(p.id)) return false;

      // In stock filter
      if (inStockOnly) {
        const hasStock = p.variants.some((v) => v.stock > 0);
        if (!hasStock) return false;
      }

      // Price filter
      const defaultVariant = p.variants[1] ?? p.variants[0];
      const price = defaultVariant?.prices[country.code]?.amount ?? 0;
      if (priceMax !== null && price > priceMax) {
        return false;
      }

      // Search keyword filter
      if (query.trim()) {
        const q = query.toLowerCase();
        const haystack = [
          p.name,
          p.inspiredBy,
          p.subtitle,
          p.familyName,
          p.categoryName ?? '',
          p.gender,
          ...p.notes.top,
          ...p.notes.heart,
          ...p.notes.base,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = (a.variants[1] ?? a.variants[0])?.prices[country.code]?.amount ?? 0;
      const priceB = (b.variants[1] ?? b.variants[0])?.prices[country.code]?.amount ?? 0;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return Number(b.isNewArrival) - Number(a.isNewArrival);
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [
    products,
    selectedCategory,
    selectedGender,
    activeFilter,
    inStockOnly,
    priceMax,
    query,
    sortBy,
    country.code,
    wishlist,
  ]);

  // Reset all filters
  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedGender('All');
    setActiveFilter('');
    setQuery('');
    setPriceMax(null);
    setInStockOnly(false);
    setSortBy('featured');
    router.push('/shop');
  };

  // Helper counts from live DB products
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    categories.forEach((c) => {
      counts[c.slug] = products.filter(
        (p) => (p.categorySlug ?? p.familySlug) === c.slug,
      ).length;
    });
    return counts;
  }, [products, categories]);

  const inStockCount = useMemo(() => {
    return products.filter((p) => p.variants.some((v) => v.stock > 0)).length;
  }, [products]);

  const outOfStockCount = Math.max(0, products.length - inStockCount);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedGender !== 'All' ||
    activeFilter !== '' ||
    query !== '' ||
    inStockOnly ||
    priceMax !== null;

  return (
    <main className="mx-auto max-w-7xl px-4 pt-2 pb-10 sm:px-6 lg:px-8 lg:pt-2 lg:pb-12">
      {/* 1. Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary transition-colors">
          Home
        </Link>
        <ChevronRight className="size-3 text-muted-foreground/60" />
        <Link href="/shop" className="hover:text-primary transition-colors">
          Collections
        </Link>
        <ChevronRight className="size-3 text-muted-foreground/60" />
        <span className="font-semibold text-primary">{pageTitle}</span>
      </nav>

      {/* 2. Mobile Search + Filter Action Bar (placed directly below breadcrumb for max screen space) */}
      <div className="mt-3 flex items-center gap-2 lg:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fragrances, notes..."
            className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-9 text-base text-foreground shadow-2xs placeholder:text-sm placeholder:text-muted-foreground/70 focus:border-secondary focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          aria-label="Open filters and sort"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-bold uppercase tracking-wider text-primary shadow-2xs transition-colors hover:border-secondary"
        >
          <SlidersHorizontal className="size-3.5" />
          <span>Filter</span>
        </button>
      </div>

      {/* 3. Main Two-Column Layout (Left: Filters Sidebar, Right: Products Grid) */}
      <div className="mt-3 lg:mt-4 lg:grid lg:grid-cols-4 lg:gap-10">

        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-1 space-y-6">
          {/* Header & Reset */}
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-primary">
              Filters
            </h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
              >
                <RotateCcw className="size-3" /> Reset
              </button>
            )}
          </div>

          {/* Section: Availability */}
          <div className="border-b border-border pb-5">
            <button
              type="button"
              onClick={() => toggleSection('availability')}
              className="flex w-full items-center justify-between py-1 text-left text-sm font-semibold text-primary"
            >
              <span>Availability</span>
              <ChevronDown
                className={cn(
                  'size-4 text-muted-foreground transition-transform',
                  !openSections.availability && '-rotate-90',
                )}
              />
            </button>
            {openSections.availability && (
              <div className="mt-3 space-y-2.5 text-xs">
                <label className="flex items-center gap-2.5 cursor-pointer text-foreground hover:text-primary">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="size-4 rounded border-border text-primary focus:ring-secondary accent-primary"
                  />
                  <span>In stock ({inStockCount})</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-muted-foreground/60">
                  <input
                    type="checkbox"
                    disabled
                    className="size-4 rounded border-border text-primary focus:ring-secondary accent-primary"
                  />
                  <span>Out of stock ({outOfStockCount})</span>
                </label>
              </div>
            )}
          </div>

          {/* Section: Price Range */}
          <div className="border-b border-border pb-5">
            <button
              type="button"
              onClick={() => toggleSection('price')}
              className="flex w-full items-center justify-between py-1 text-left text-sm font-semibold text-primary"
            >
              <span>Price</span>
              <ChevronDown
                className={cn(
                  'size-4 text-muted-foreground transition-transform',
                  !openSections.price && '-rotate-90',
                )}
              />
            </button>
            {openSections.price && (
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-1 items-center rounded-lg border border-border bg-card px-2.5 py-1.5">
                    <span className="text-muted-foreground mr-1">{country.symbol}</span>
                    <span className="font-semibold text-primary">{minCatalogPrice}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">to</span>
                  <div className="flex flex-1 items-center rounded-lg border border-border bg-card px-2.5 py-1.5">
                    <span className="text-muted-foreground mr-1">{country.symbol}</span>
                    <span className="font-semibold text-primary">
                      {priceMax ?? maxCatalogPrice}
                    </span>
                  </div>
                </div>

                {/* Range input slider */}
                <input
                  type="range"
                  min={minCatalogPrice}
                  max={maxCatalogPrice}
                  step={50}
                  value={priceMax ?? maxCatalogPrice}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Section: Categories */}
          <div className="border-b border-border pb-5">
            <button
              type="button"
              onClick={() => toggleSection('category')}
              className="flex w-full items-center justify-between py-1 text-left text-sm font-semibold text-primary"
            >
              <span>Product Type</span>
              <ChevronDown
                className={cn(
                  'size-4 text-muted-foreground transition-transform',
                  !openSections.category && '-rotate-90',
                )}
              />
            </button>
            {openSections.category && (
              <div className="mt-3 space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'flex w-full items-center justify-between rounded-md px-2 py-1.5 transition-colors',
                    selectedCategory === 'all'
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'text-foreground hover:bg-accent/60',
                  )}
                >
                  <span>All Products</span>
                  <span className="text-[11px] opacity-80">{categoryCounts.all}</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2 py-1.5 transition-colors',
                      selectedCategory === cat.slug
                        ? 'bg-primary text-primary-foreground font-semibold'
                        : 'text-foreground hover:bg-accent/60',
                    )}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[11px] opacity-80">
                      {categoryCounts[cat.slug] ?? 0}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Section: Gender / Collection */}
          <div className="pb-2">
            <button
              type="button"
              onClick={() => toggleSection('gender')}
              className="flex w-full items-center justify-between py-1 text-left text-sm font-semibold text-primary"
            >
              <span>Gender</span>
              <ChevronDown
                className={cn(
                  'size-4 text-muted-foreground transition-transform',
                  !openSections.gender && '-rotate-90',
                )}
              />
            </button>
            {openSections.gender && (
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                {['All', 'Men', 'Women', 'Unisex'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGender(g)}
                    className={cn(
                      'rounded-md px-3 py-1.5 border text-xs font-medium transition-colors',
                      selectedGender === g
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:border-secondary',
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Content: Products Grid */}
        <section className="lg:col-span-3">
          {/* Desktop Top Bar: Count & Sort Dropdown */}
          <div className="hidden items-center justify-between border-b border-border/70 pb-5 lg:flex">
            {/* Count (like reference: "78 products") */}
            <p className="text-sm font-medium text-muted-foreground">
              <strong className="text-primary font-bold text-base sm:text-lg">
                {filteredProducts.length}
              </strong>{' '}
              products
            </p>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs font-semibold text-muted-foreground whitespace-nowrap">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-primary focus:border-secondary focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips (Desktop only — mobile manages all filters inside bottom sheet) */}
          {hasActiveFilters && (
            <div className="mt-3 hidden flex-wrap items-center gap-2 lg:flex">
              {selectedCategory !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  Category: {categories.find((c) => c.slug === selectedCategory)?.name ?? selectedCategory}
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className="hover:text-secondary"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {selectedGender !== 'All' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  Gender: {selectedGender}
                  <button
                    type="button"
                    onClick={() => setSelectedGender('All')}
                    className="hover:text-secondary"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {inStockOnly && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  In stock only
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="hover:text-secondary"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {priceMax !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  Max: {country.symbol} {priceMax}
                  <button
                    type="button"
                    onClick={() => setPriceMax(null)}
                    className="hover:text-secondary"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              {query && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  Search: &ldquo;{query}&rdquo;
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="hover:text-secondary"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              )}

              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-secondary hover:underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Product Grid */}
          {catalogLoading ? (
            <div className="mt-2 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-6 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl border border-border bg-card"
                />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="mt-2 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-6 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
              <h3 className="font-display text-2xl font-semibold text-primary">
                No Products Found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-muted-foreground">
                No creations match your selected filters. Try broadening your criteria or reset
                all filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-secondary"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Mobile Bottom-Up Sort & Filter Sheet */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Sort and Filter"
        >
          <div
            className="fixed inset-0 touch-none overscroll-none bg-primary/45 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />

          <aside className="relative z-10 flex max-h-[84dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-border bg-card shadow-elevated">
            {/* Drag Handle & Header */}
            <div className="flex flex-col items-center px-5 pt-3 pb-3">
              <div className="h-1 w-10 rounded-full bg-border" />
              <div className="mt-3 flex w-full items-center justify-between">
                <h2 className="font-sans text-base font-bold text-primary">
                  Sort &amp; Filter
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-primary"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Filter Sections */}
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-3">
              {/* Gender */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Gender
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {['All', 'Men', 'Women', 'Unisex'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGender(g)}
                      className={cn(
                        'rounded-full border px-4 py-1.5 text-xs font-medium transition-colors',
                        selectedGender === g
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-primary',
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Filter */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Product Filter
                </p>
                <button
                  type="button"
                  onClick={() => setInStockOnly((prev) => !prev)}
                  className={cn(
                    'mt-2 flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-xs font-medium transition-colors',
                    inStockOnly
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background text-primary',
                  )}
                >
                  <span>In Stock Products Only</span>
                  {inStockOnly && <Check className="size-4" />}
                </button>
              </div>

              {/* Sort By */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Sort By
                </p>
                <div className="mt-2 space-y-2">
                  {(
                    [
                      { value: 'featured', label: 'Featured' },
                      { value: 'newest', label: 'Newest' },
                      { value: 'price-asc', label: 'Price: Low → High' },
                      { value: 'price-desc', label: 'Price: High → Low' },
                      { value: 'rating', label: 'Highest Rated' },
                    ] as Array<{ value: SortOption; label: string }>
                  ).map((opt) => {
                    const active = sortBy === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSortBy(opt.value)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-xs font-medium transition-colors',
                          active
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-background text-primary',
                        )}
                      >
                        <span>{opt.label}</span>
                        {active && <Check className="size-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Category
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    className={cn(
                      'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                      selectedCategory === 'all'
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-primary',
                    )}
                  >
                    All Products
                  </button>
                  {categories.map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => setSelectedCategory(c.slug)}
                      className={cn(
                        'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                        selectedCategory === c.slug
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-primary',
                      )}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom 50/50 Reset & Apply Actions */}
            <div className="grid grid-cols-2 gap-3 border-t border-border/70 bg-card px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  setMobileFiltersOpen(false);
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-background text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:bg-accent"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-secondary"
              >
                Apply
              </button>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-accent" />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
