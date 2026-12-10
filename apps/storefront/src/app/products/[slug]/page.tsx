'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import {
  mapApiProductToPerfumeProduct,
  type ApiProductPayload,
  type PerfumeProduct,
  type VariantSize,
} from '@/lib/store-data';
import { useStore } from '@/context/store-context';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    products,
    country,
    addToCart,
    getVariantPrice,
    isWishlisted,
    toggleWishlist,
    formatPrice,
  } = useStore();

  const cachedProduct = products.find(
    (p) => p.slug === params.slug || p.id === params.slug,
  );
  const [product, setProduct] = useState<PerfumeProduct | null>(cachedProduct ?? null);
  const [loading, setLoading] = useState(!cachedProduct);
  const [selectedSize, setSelectedSize] = useState<VariantSize>('50ml');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const slug = params.slug;
    if (!slug) return;
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    let cancelled = false;

    setLoading((prev) => (product?.slug === slug ? prev : true));
    setSelectedImageIdx(0);
    setQuantity(1);

    void fetch(`${apiBase}/products/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { data?: ApiProductPayload } | null) => {
        if (cancelled) return;
        if (payload?.data) {
          const mapped = mapApiProductToPerfumeProduct(payload.data);
          setProduct(mapped);
          const defaultVariant = mapped.variants[1] ?? mapped.variants[0];
          if (defaultVariant) setSelectedSize(defaultVariant.size);
        } else {
          setProduct(null);
        }
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [params.slug]);

  if (loading && !product) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="h-4 w-56 animate-pulse rounded bg-accent" />
        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-square w-full animate-pulse rounded-3xl border border-border bg-accent/60" />
          </div>
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-40 animate-pulse rounded bg-accent" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-accent" />
            <div className="h-24 w-full animate-pulse rounded-2xl bg-accent/60" />
            <div className="h-32 w-full animate-pulse rounded-2xl bg-accent/50" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          404 • Creation Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-primary sm:text-4xl">
          This Fragrance Is Not in Our Vault
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Explore our complete collection of inspired luxury fragrances.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Shop
        </Link>
      </main>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ??
    product.variants[1] ??
    product.variants[0];
  const priceInfo = activeVariant ? getVariantPrice(activeVariant) : null;
  const saved = isWishlisted(product.id);
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const activeImage = productImages[selectedImageIdx] ?? productImages[0] ?? null;

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categorySlug === product.categorySlug ||
          p.familySlug === product.familySlug ||
          p.isFeatured),
    )
    .slice(0, 4);

  const handleBuyNow = () => {
    if (!activeVariant) return;
    addToCart(product, activeVariant, quantity);
    router.push('/checkout');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs font-medium text-muted-foreground"
      >
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-primary">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={product.categorySlug ? `/shop?category=${product.categorySlug}` : '/shop'}
          className="hover:text-primary"
        >
          {product.categoryName ?? product.familyName}
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-primary">{product.name}</span>
      </nav>

      {/* Main Two-Column Product Stage */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Product Image Showcase */}
        <div className="lg:col-span-6">
          <div className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-card via-accent/55 to-accent shadow-card">
            {product.badge && (
              <span className="absolute left-5 top-5 z-10 rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {product.badge}
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label="Toggle wishlist"
              className="absolute right-5 top-5 z-10 inline-flex size-10 items-center justify-center rounded-full border border-border bg-card/90 text-primary shadow-2xs backdrop-blur-xs hover:border-secondary"
            >
              <Heart className={cn('size-5', saved && 'fill-secondary text-secondary')} />
            </button>

            {activeImage ? (
              <img
                src={activeImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8">
                <div className="h-72 w-72 sm:h-96 sm:w-96">
                  <PerfumeBottleVisual
                    style={product.bottleStyle}
                    subtitle={(activeVariant?.concentration ?? 'Eau de Parfum').toUpperCase()}
                    sizeLabel={
                      activeVariant
                        ? `${activeVariant.size} | SKU: ${activeVariant.sku}`
                        : '50ml'
                    }
                    variant="limited"
                    className="h-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Gallery thumbnails when product has multiple images */}
          {productImages.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {productImages.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    'size-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:size-20',
                    idx === selectedImageIdx
                      ? 'border-primary shadow-soft'
                      : 'border-border opacity-75 hover:opacity-100',
                  )}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-primary">
            <span className="rounded-full border border-border bg-card px-3 py-1">
              {product.gender}
            </span>
            {activeVariant && (
              <span className="rounded-full border border-border bg-card px-3 py-1">
                {activeVariant.concentration}
              </span>
            )}
            <span className="rounded-full border border-border bg-card px-3 py-1">
              Longevity: {product.longevity}
            </span>
          </div>
        </div>

        {/* Right: Details, Multi-Country Price & Variant Picker */}
        <div className="lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            {product.inspiredBy}
          </p>

          <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>

          <p className="mt-1.5 text-sm font-medium text-secondary">{product.subtitle}</p>

          {/* Rating & Stock Status */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
            {product.rating > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-medium text-primary">
                <Star className="size-3.5 fill-secondary text-secondary" />
                <strong>{product.rating}</strong> ({product.reviewCount} verified reviews)
              </span>
            )}
            {activeVariant && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                <Check className="size-4 text-secondary" />
                {activeVariant.stock > 0
                  ? `In Stock (${activeVariant.stock} units available • SKU: ${activeVariant.sku})`
                  : `Out of Stock (SKU: ${activeVariant.sku})`}
              </span>
            )}
          </div>

          {/* Country-Specific Selling Price */}
          {priceInfo && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-sans text-3xl font-bold text-primary">
                  {priceInfo.formatted}
                </span>
                {priceInfo.formattedCompareAt && (
                  <span className="text-base text-muted-foreground/70 line-through">
                    {priceInfo.formattedCompareAt}
                  </span>
                )}
                {priceInfo.discountPercent && (
                  <span className="rounded-md bg-accent px-2.5 py-0.5 text-xs font-bold text-primary">
                    Save {priceInfo.discountPercent}%
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Price in <strong className="text-primary">{country.name}</strong> (
                {country.currency}) • Paid securely via{' '}
                <strong className="text-primary">{country.paymentLabel}</strong>
              </p>
            </div>
          )}

          {/* Description */}
          {product.story && (
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              {product.story}
            </p>
          )}

          {/* Bottle Volume Variant Selection */}
          {product.variants.length > 0 && activeVariant && (
            <div className="mt-7">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-primary">
                  Select Bottle Size
                </span>
                <span className="font-medium text-muted-foreground">
                  {activeVariant.concentration}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-3">
                {product.variants.map((variant) => {
                  const vPrice = getVariantPrice(variant);
                  const isSelected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedSize(variant.size)}
                      className={cn(
                        'flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                        isSelected
                          ? 'border-primary bg-accent/80 shadow-[0_0_0_1px_#583113]'
                          : 'border-border bg-card hover:border-secondary hover:bg-accent/35',
                      )}
                    >
                      <span className="font-display text-base font-semibold text-primary">
                        {variant.size}
                      </span>
                      <span className="mt-0.5 text-[11px] text-muted-foreground">
                        {variant.concentration === 'Extrait de Parfum'
                          ? 'Extrait 30%'
                          : 'EDP 25%'}
                      </span>
                      <span className="mt-2 font-sans text-sm font-bold text-primary">
                        {vPrice.formatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag + Instant Checkout */}
          {activeVariant && priceInfo && (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex h-12 items-center justify-between rounded-xl border border-border bg-card px-3 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-1 text-primary hover:text-secondary"
                >
                  <Minus className="size-4" />
                </button>
                <span className="font-sans text-sm font-bold text-primary">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, activeVariant.stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-1 text-primary hover:text-secondary"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={activeVariant.stock <= 0}
                onClick={() => addToCart(product, activeVariant, quantity)}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-colors hover:bg-secondary disabled:opacity-50"
              >
                <ShoppingBag className="size-4" />
                Add to Bag • {formatPrice(priceInfo.amount * quantity)}
              </button>

              <button
                type="button"
                disabled={activeVariant.stock <= 0}
                onClick={handleBuyNow}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-primary bg-accent px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>
          )}

          {/* Performance & Shipping Badges */}
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-border pt-6 text-xs font-medium sm:grid-cols-3">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Clock className="size-4 shrink-0 text-secondary" />
              <span>{product.longevity}</span>
            </div>
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Flame className="size-4 shrink-0 text-secondary" />
              <span>{product.sillage}</span>
            </div>
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Truck className="size-4 shrink-0 text-secondary" />
              <span>Free over {formatPrice(country.freeShippingThreshold)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Olfactory Pyramid (Top / Heart / Base Notes) */}
      <section className="mt-14 rounded-3xl border border-border bg-accent/55 p-6 shadow-soft sm:p-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
              Olfactory Architecture
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-primary sm:text-3xl">
              Fragrance Note Pyramid
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.occasion.map((occ) => (
              <span
                key={occ}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-primary"
              >
                {occ}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              stage: 'Top Notes',
              subtitle: 'First 15 – 30 minutes on skin',
              items: product.notes.top,
            },
            {
              stage: 'Heart Notes',
              subtitle: 'The core signature (1 – 6 hours)',
              items: product.notes.heart,
            },
            {
              stage: 'Base Notes',
              subtitle: 'Deep dry-down (6 – 14+ hours)',
              items: product.notes.base,
            },
          ].map((tier) => (
            <div
              key={tier.stage}
              className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
                <Sparkles className="size-3.5" />
                {tier.stage}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{tier.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tier.items.map((note) => (
                  <span
                    key={note}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-primary"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Related Creations */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">
              You May Also Adore
            </h2>
            <Link
              href="/shop"
              className="text-xs font-semibold text-secondary hover:text-primary"
            >
              Explore All →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
