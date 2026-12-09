'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FRAGRANCE_FAMILIES,
  PERFUME_CATALOG,
  PRODUCT_CATEGORIES,
} from '@/lib/store-data';
import { useStore } from '@/context/store-context';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

function ShopCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { country, wishlist } = useStore();

  const paramCategory = searchParams.get('category') ?? 'all';
  const paramGender = searchParams.get('gender') ?? 'All';
  const paramFilter = searchParams.get('filter') ?? '';
  const paramFamily = searchParams.get('family') ?? 'all';
  const paramQuery = searchParams.get('q') ?? '';

  // Local filter states
  const [selectedCategory, setSelectedCategory] = useState<string>(paramCategory);
  const [selectedGender, setSelectedGender] = useState<string>(paramGender);
  const [selectedFamily, setSelectedFamily] = useState<string>(paramFamily);
  const [activeFilter, setActiveFilter] = useState<string>(paramFilter);
  const [query, setQuery] = useState<string>(paramQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Accordion states for filter sections
  const [openSections, setOpenSections] = useState({
    availability: true,
    price: true,
    category: true,
    gender: true,
    family: true,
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
    setSelectedFamily(paramFamily);
    setActiveFilter(paramFilter);
    setQuery(paramQuery);
  }

  // Determine dynamic price bounds for currently selected country
  const catalogPrices = useMemo(() => {
    return PERFUME_CATALOG.map((p) => {
      const v = p.variants[1] ?? p.variants[0];
      return v?.prices[country.code]?.amount ?? 0;
    });
  }, [country.code]);

  const minCatalogPrice = Math.min(...catalogPrices, 0);
  const maxCatalogPrice = Math.max(...catalogPrices, 3000);

  // Dynamic Page Title & Breadcrumb label based on active selection
  const pageTitle = useMemo(() => {
    if (selectedCategory === 'perfumes') {
      if (selectedGender === 'Men') return 'Men Perfume';
      if (selectedGender === 'Women') return 'Women Perfume';
      if (selectedGender === 'Unisex') return 'Unisex Perfume';
      return 'Perfumes';
    }
    if (selectedCategory && selectedCategory !== 'all') {
      const found = PRODUCT_CATEGORIES.find((c) => c.slug === selectedCategory);
      if (found) return found.name;
    }
    if (selectedGender !== 'All') {
      return `${selectedGender} Fragrances`;
    }
    if (activeFilter === 'bestsellers') return 'Best Sellers';
    if (activeFilter === 'new') return 'New Arrivals';
    if (activeFilter === 'limited') return 'Build Your Box & Limited Reserve';
    if (activeFilter === 'wishlist') return 'Your Saved Fragrances';
    if (query.trim()) return `Search results for "${query.trim()}"`;
    return 'All Fragrances';
  }, [selectedCategory, selectedGender, activeFilter, query]);

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return PERFUME_CATALOG.filter((p) => {
      // Category filter
      if (selectedCategory !== 'all') {
        const cat = p.categorySlug ?? 'perfumes';
        if (cat !== selectedCategory) return false;
      }

      // Gender filter
      if (selectedGender !== 'All') {
        if (p.gender !== selectedGender && p.gender !== 'Unisex') return false;
      }

      // Olfactory Family filter
      if (selectedFamily !== 'all') {
        if (p.familySlug !== selectedFamily) return false;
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
    selectedCategory,
    selectedGender,
    selectedFamily,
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
    setSelectedFamily('all');
    setActiveFilter('');
    setQuery('');
    setPriceMax(null);
    setInStockOnly(false);
    setSortBy('featured');
    router.push('/shop');
  };

  // Helper counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: PERFUME_CATALOG.length };
    PRODUCT_CATEGORIES.forEach((c) => {
      counts[c.slug] = PERFUME_CATALOG.filter(
        (p) => (p.categorySlug ?? 'perfumes') === c.slug,
      ).length;
    });
    return counts;
  }, []);

  const inStockCount = useMemo(() => {
    return PERFUME_CATALOG.filter((p) => p.variants.some((v) => v.stock > 0)).length;
  }, []);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedGender !== 'All' ||
    selectedFamily !== 'all' ||
    activeFilter !== '' ||
    query !== '' ||
    inStockOnly ||
    priceMax !== null;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      {/* 1. Breadcrumbs (matching reference e.g. "Home / Collections / Men Perfume") */}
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

      {/* 2. Page Title Header */}
      <div className="mt-4 pb-6 border-b border-border/80">
        <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl">
          {pageTitle}
        </h1>
        {selectedCategory !== 'all' && (
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-2xl">
            {PRODUCT_CATEGORIES.find((c) => c.slug === selectedCategory)?.description}
          </p>
        )}
      </div>

      {/* 3. Main Two-Column Layout (Left: Filters Sidebar, Right: Products Grid) */}
      <div className="mt-8 lg:grid lg:grid-cols-4 lg:gap-10">
        {/* Mobile Filter Button */}
        <div className="flex items-center justify-between pb-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold text-primary shadow-2xs hover:border-secondary"
          >
            <SlidersHorizontal className="size-3.5" />
            Filters {hasActiveFilters && '(Active)'}
          </button>
          <span className="text-xs text-muted-foreground">
            <strong>{filteredProducts.length}</strong> products
          </span>
        </div>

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
                  <span>Out of stock (0)</span>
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
                {PRODUCT_CATEGORIES.map((cat) => (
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
          <div className="border-b border-border pb-5">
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

          {/* Section: Fragrance Family */}
          <div className="pb-2">
            <button
              type="button"
              onClick={() => toggleSection('family')}
              className="flex w-full items-center justify-between py-1 text-left text-sm font-semibold text-primary"
            >
              <span>Fragrance Family</span>
              <ChevronDown
                className={cn(
                  'size-4 text-muted-foreground transition-transform',
                  !openSections.family && '-rotate-90',
                )}
              />
            </button>
            {openSections.family && (
              <div className="mt-3 space-y-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedFamily('all')}
                  className={cn(
                    'block w-full text-left rounded-md px-2 py-1 transition-colors',
                    selectedFamily === 'all'
                      ? 'font-bold text-secondary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  All Families
                </button>
                {FRAGRANCE_FAMILIES.map((f) => (
                  <button
                    key={f.slug}
                    type="button"
                    onClick={() => setSelectedFamily(f.slug)}
                    className={cn(
                      'block w-full text-left rounded-md px-2 py-1 transition-colors',
                      selectedFamily === f.slug
                        ? 'font-bold text-secondary'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Main Content: Products Grid */}
        <section className="lg:col-span-3">
          {/* Top Bar: Count & Sort Dropdown */}
          <div className="flex flex-col gap-3 pb-5 sm:flex-row sm:items-center sm:justify-between border-b border-border/70">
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

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {selectedCategory !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  Category: {PRODUCT_CATEGORIES.find((c) => c.slug === selectedCategory)?.name ?? selectedCategory}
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

              {selectedFamily !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-secondary/40 bg-accent px-3 py-1 text-xs font-medium text-primary">
                  Family: {FRAGRANCE_FAMILIES.find((f) => f.slug === selectedFamily)?.name}
                  <button
                    type="button"
                    onClick={() => setSelectedFamily('all')}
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

          {/* Product Grid (3 columns on desktop as in reference image) */}
          {filteredProducts.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      {/* Mobile Filters Slide-over Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-primary/40 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative ml-auto flex w-80 max-w-[85vw] flex-col justify-between overflow-y-auto bg-background p-6 shadow-elevated">
            <div>
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="font-sans text-base font-bold text-primary">
                  Filter Products
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg border border-border p-1.5 text-primary"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Mobile Filter Options */}
              <div className="mt-5 space-y-6">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Categories
                  </label>
                  <div className="mt-2 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setMobileFiltersOpen(false);
                      }}
                      className={cn(
                        'block w-full text-left rounded-md px-3 py-2 text-xs font-medium',
                        selectedCategory === 'all'
                          ? 'bg-primary text-primary-foreground font-semibold'
                          : 'hover:bg-accent',
                      )}
                    >
                      All Products
                    </button>
                    {PRODUCT_CATEGORIES.map((c) => (
                      <button
                        key={c.slug}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(c.slug);
                          setMobileFiltersOpen(false);
                        }}
                        className={cn(
                          'block w-full text-left rounded-md px-3 py-2 text-xs font-medium',
                          selectedCategory === c.slug
                            ? 'bg-primary text-primary-foreground font-semibold'
                            : 'hover:bg-accent',
                        )}
                      >
                        {c.name} ({categoryCounts[c.slug] ?? 0})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Gender
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {['All', 'Men', 'Women', 'Unisex'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGender(g)}
                        className={cn(
                          'rounded-md px-3 py-1.5 text-xs font-medium border',
                          selectedGender === g
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'border-border bg-card',
                        )}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-secondary">
                    Availability
                  </label>
                  <div className="mt-2">
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={inStockOnly}
                        onChange={(e) => setInStockOnly(e.target.checked)}
                        className="size-4 rounded accent-primary"
                      />
                      <span>In stock ({inStockCount})</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-lg bg-primary py-2.5 text-center text-xs font-semibold text-primary-foreground hover:bg-secondary"
              >
                Apply Filters ({filteredProducts.length} Results)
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
