'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import {
  FRAGRANCE_FAMILIES,
  PERFUME_CATALOG,
  getFamilyBySlug,
} from '@/lib/store-data';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

export default function CollectionDetailPage() {
  const params = useParams<{ slug: string }>();
  const family = getFamilyBySlug(params.slug);

  if (!family) {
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

  const products = PERFUME_CATALOG.filter((p) => p.familySlug === family.slug);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Switcher tabs across all 5 families */}
      <div className="flex flex-wrap items-center gap-2 pb-6">
        <Link
          href="/collections"
          className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-primary hover:border-secondary"
        >
          ← All Families
        </Link>
        {FRAGRANCE_FAMILIES.map((f) => (
          <Link
            key={f.slug}
            href={`/collections/${f.slug}`}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors',
              f.slug === family.slug
                ? 'bg-primary text-primary-foreground'
                : 'border border-border bg-card text-foreground hover:border-secondary hover:bg-accent/50',
            )}
          >
            {f.name}
          </Link>
        ))}
      </div>

      {/* Collection Banner */}
      <div className="rounded-3xl border border-border bg-gradient-to-r from-accent via-card to-accent p-8 shadow-soft sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          {family.tagline}
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
          {family.name} Fragrance Family
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {family.description}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {family.notesPreview.map((note) => (
            <span
              key={note}
              className="rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-primary"
            >
              Signature Note: {note}
            </span>
          ))}
        </div>
      </div>

      {/* Products in this Family */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </main>
  );
}
