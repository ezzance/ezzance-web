'use client';

import Link from 'next/link';
import { ShoppingBag, Star } from 'lucide-react';
import { useStore } from '@/context/store-context';
import type { PerfumeProduct } from '@/lib/store-data';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';

interface ProductCardProps {
  product: PerfumeProduct;
  compact?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getVariantPrice } = useStore();
  const defaultVariant = product.variants[1] ?? product.variants[0]!;
  const priceInfo = getVariantPrice(defaultVariant);

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card p-3 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-card sm:p-5">
      {/* Clickable product image or fallback bottle visual */}
      <Link
        href={`/products/${product.slug}`}
        className="mb-2.5 block overflow-hidden rounded-xl bg-gradient-to-b from-background via-accent/45 to-background/80 focus:outline-none"
        aria-label={`View ${product.name}`}
      >
        {product.imageUrl ? (
          <div className="aspect-[4/4.2] w-full overflow-hidden">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="py-2">
            <PerfumeBottleVisual
              style={product.bottleStyle}
              subtitle={product.familyName.toUpperCase()}
              sizeLabel={`${defaultVariant.size} | EAU DE PARFUM`}
              variant="card"
              className="transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}
      </Link>

      {/* Product title, metadata & price row */}
      <div className="mt-1 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
            <span>{product.familyName}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-primary">
              <Star className="size-3 fill-secondary text-secondary" />
              {product.rating}
            </span>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className="mt-1.5 line-clamp-2 block font-display text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-secondary sm:text-lg"
          >
            {product.name}
          </Link>
        </div>

        <div className="mt-2.5 flex flex-col gap-2.5 sm:mt-3 sm:gap-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="whitespace-nowrap font-sans text-sm font-bold text-primary sm:text-base">
              {priceInfo.formatted}
            </span>
            {priceInfo.formattedCompareAt && (
              <span className="whitespace-nowrap text-[11px] text-muted-foreground/70 line-through sm:text-xs">
                {priceInfo.formattedCompareAt}
              </span>
            )}
            {priceInfo.discountPercent && (
              <span className="whitespace-nowrap text-[11px] font-bold text-emerald-700 sm:text-xs">
                {priceInfo.discountPercent}% off
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product, defaultVariant, 1)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-soft transition-all hover:bg-secondary active:scale-[0.98] sm:h-10 sm:gap-2 sm:text-sm"
          >
            <ShoppingBag className="size-3.5 sm:size-4" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </article>
  );
}
