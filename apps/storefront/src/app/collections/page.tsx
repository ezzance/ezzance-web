'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useStore } from '@/context/store-context';
import { ProductCard } from '@/components/product-card';

export default function CollectionsPage() {
  const { products, categories, catalogLoading } = useStore();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-border pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Curated Categories
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
          Discover by Collection
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Explore every Ezzance collection—from signature perfumes and pure musk oils to
          home ambience sprays and royal bukhoor.
        </p>
      </div>

      {catalogLoading ? (
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="aspect-[16/11] animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Category Cards */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group relative isolate flex aspect-[16/11] flex-col justify-end overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-secondary hover:shadow-card sm:p-5"
              >
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-accent via-card to-secondary/20" />
                )}
                <div
                  aria-hidden
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-[#F7EEE4] via-[#F7EEE4]/65 to-transparent"
                />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold text-primary transition-colors group-hover:text-secondary sm:text-lg">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {cat.productCount} {cat.productCount === 1 ? 'Product' : 'Products'}
                    </p>
                  </div>
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Detailed Sections per Category */}
          <div className="mt-16 space-y-16">
            {categories.map((cat) => {
              const catProducts = products.filter(
                (p) => (p.categorySlug ?? p.familySlug) === cat.slug,
              );
              if (catProducts.length === 0) return null;

              return (
                <section
                  key={cat.id}
                  className="rounded-3xl border border-border bg-accent/45 p-6 shadow-soft sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 lg:flex-row lg:items-end">
                    <div>
                      {cat.tagline && (
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
                          {cat.tagline}
                        </p>
                      )}
                      <h2 className="mt-1.5 font-display text-2xl font-semibold text-primary sm:text-3xl">
                        {cat.name}
                      </h2>
                      {cat.description && (
                        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                          {cat.description}
                        </p>
                      )}
                      {cat.notesPreview && cat.notesPreview.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {cat.notesPreview.map((note) => (
                            <span
                              key={note}
                              className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-semibold text-primary"
                            >
                              {note}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <Link
                      href={`/collections/${cat.slug}`}
                      className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-secondary"
                    >
                      Open {cat.name}
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {catProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
