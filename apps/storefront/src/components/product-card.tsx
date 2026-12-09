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

export function ProductCard({ product, compact = false }: ProductCardProps) {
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

          {!compact && (
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-1.5 border-t border-border/70 pt-3 sm:mt-4 sm:gap-2 sm:pt-3.5">
          <div className="flex min-w-0 flex-nowrap items-baseline gap-1 sm:gap-1.5">
            <span className="whitespace-nowrap font-sans text-[13px] font-bold text-primary sm:text-base">
              {priceInfo.formatted}
            </span>
            {priceInfo.formattedCompareAt && (
              <span className="whitespace-nowrap text-[10px] text-muted-foreground/70 line-through sm:text-xs">
                {priceInfo.formattedCompareAt}
              </span>
            )}
            {priceInfo.discountPercent && (
              <span className="whitespace-nowrap text-[10px] font-bold text-emerald-700 sm:text-xs">
                {priceInfo.discountPercent}% off
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product, defaultVariant, 1)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft transition-all hover:bg-secondary active:scale-95 sm:size-9"
          >
            <ShoppingBag className="size-3.5 sm:size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
