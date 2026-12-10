'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useStore } from '@/context/store-context';
import { ProductCard } from '@/components/product-card';

function SearchContent() {
  const searchParams = useSearchParams();
  const { products, catalogLoading } = useStore();
  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [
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
        .toLowerCase()
        .includes(q),
    );
  }, [products, query]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
        Fragrance Discovery
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-4xl">
        Search Our Atelier Vault
      </h1>

      <div className="mt-6 max-w-2xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by perfume name, inspired icon (e.g. Creed, Sauvage, Oud Wood) or note..."
            className="h-12 w-full rounded-xl border border-border bg-card pl-12 pr-4 text-sm text-foreground shadow-2xs placeholder:text-muted-foreground/70 focus:border-secondary focus:outline-none"
          />
        </div>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Found <strong className="text-primary">{results.length}</strong> matching creations
        {query.trim() ? ` for "${query}"` : ''}
      </p>

      {catalogLoading ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
          <h2 className="font-display text-2xl font-semibold text-primary">
            No Fragrances Matched &ldquo;{query}&rdquo;
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try searching for notes like Oud, Vanilla, Bergamot, Rose, or Sandalwood.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            Browse Full Collection
          </Link>
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-accent" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
