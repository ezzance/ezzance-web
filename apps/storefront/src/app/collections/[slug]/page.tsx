'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '@/context/store-context';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

export default function CollectionDetailPage() {
  const params = useParams<{ slug: string }>();
  const { products, categories, catalogLoading } = useStore();
  const category = categories.find((c) => c.slug === params.slug);

  if (catalogLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="h-44 animate-pulse rounded-3xl border border-border bg-accent/60" />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      </main>
    );
  }

  if (!category) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-primary">
          Collection Not Found
        </h1>
        <Link
          href="/collections"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> All Collections
        </Link>
      </main>
    );
  }

  const categoryProducts = products.filter(
    (p) => (p.categorySlug ?? p.familySlug) === category.slug,
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Switcher tabs across all DB categories */}
      <div className="flex flex-wrap items-center gap-2 pb-6">
        <Link
          href="/collections"
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-primary hover:border-secondary"
        >
          ← All Collections
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/collections/${c.slug}`}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
              c.slug === category.slug
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-foreground hover:border-secondary hover:bg-accent/50',
            )}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Collection Banner */}
      <div className="rounded-3xl border border-border bg-gradient-to-r from-accent via-card to-accent p-8 shadow-soft sm:p-12">
        {category.tagline && (
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            {category.tagline}
          </p>
        )}
        <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {category.description}
          </p>
        )}
        {category.notesPreview && category.notesPreview.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {category.notesPreview.map((note) => (
              <span
                key={note}
                className="rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-primary"
              >
                Signature Note: {note}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Products in this Category */}
      {categoryProducts.length > 0 ? (
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-primary">
            No Products in This Collection Yet
          </h2>
          <Link
            href="/shop"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-secondary"
          >
            Browse All Fragrances
          </Link>
        </div>
      )}
    </main>
  );
}
