'use client';

import { useState } from 'react';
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
  PERFUME_CATALOG,
  getProductBySlug,
  type VariantSize,
} from '@/lib/store-data';
import { useStore } from '@/context/store-context';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const product = getProductBySlug(params.slug);
  const {
    country,
    addToCart,
    getVariantPrice,
    isWishlisted,
    toggleWishlist,
    formatPrice,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<VariantSize>('50ml');
  const [quantity, setQuantity] = useState(1);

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
    product.variants.find((v) => v.size === selectedSize) ?? product.variants[0]!;
  const priceInfo = getVariantPrice(activeVariant);
  const saved = isWishlisted(product.id);
  const relatedProducts = PERFUME_CATALOG.filter(
    (p) => p.id !== product.id && (p.familySlug === product.familySlug || p.isFeatured),
  ).slice(0, 4);

  const handleBuyNow = () => {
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
          href={`/collections/${product.familySlug}`}
          className="hover:text-primary"
        >
          {product.familyName}
        </Link>
        <span>/</span>
        <span className="truncate font-semibold text-primary">{product.name}</span>
      </nav>

      {/* Main Two-Column Product Stage */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Flacon Showcase on Warm Cream-Beige Pedestal */}
        <div className="lg:col-span-6">
          <div className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-border bg-gradient-to-b from-card via-accent/55 to-accent p-8 shadow-card">
            {product.badge && (
              <span className="absolute left-5 top-5 rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {product.badge}
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label="Toggle wishlist"
              className="absolute right-5 top-5 inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-primary shadow-2xs hover:border-secondary"
            >
              <Heart className={cn('size-5', saved && 'fill-secondary text-secondary')} />
            </button>

            <div className="h-72 w-72 sm:h-96 sm:w-96">
              <PerfumeBottleVisual
                style={product.bottleStyle}
                subtitle={activeVariant.concentration.toUpperCase()}
                sizeLabel={`${activeVariant.size} | SKU: ${activeVariant.sku}`}
                variant="limited"
                className="h-full"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-primary">
              <span className="rounded-full border border-border bg-card px-3 py-1">
                {product.gender}
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1">
                {activeVariant.concentration}
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1">
                Longevity: {product.longevity}
              </span>
            </div>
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
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-medium text-primary">
              <Star className="size-3.5 fill-secondary text-secondary" />
              <strong>{product.rating}</strong> ({product.reviewCount} verified reviews)
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <Check className="size-4 text-secondary" />
              In Stock ({activeVariant.stock} units available • SKU: {activeVariant.sku})
            </span>
          </div>

          {/* Country-Specific Selling Price */}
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

          {/* Description */}
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            {product.story}
          </p>

          {/* Bottle Volume Variant Selection (30ml / 50ml / 100ml) */}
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
                const isSelected = variant.size === selectedSize;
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

          {/* Quantity + Add to Bag + Instant Checkout */}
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
                  setQuantity((q) => Math.min(activeVariant.stock, q + 1))
                }
                aria-label="Increase quantity"
                className="p-1 text-primary hover:text-secondary"
              >
                <Plus className="size-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, activeVariant, quantity)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card transition-colors hover:bg-secondary"
            >
              <ShoppingBag className="size-4" />
              Add to Bag • {formatPrice(priceInfo.amount * quantity)}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-primary bg-accent px-5 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Buy Now
            </button>
          </div>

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

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
