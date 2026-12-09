import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FRAGRANCE_FAMILIES, PERFUME_CATALOG } from '@/lib/store-data';
import { FragranceFamilyCard } from '@/components/fragrance-family-card';
import { ProductCard } from '@/components/product-card';

export default function CollectionsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-border pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Olfactory Families
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
          Discover by Fragrance Family
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Every Ezzance creation belongs to one of five classical fragrance families—from
          sun-lit Calabrian citrus to smoky Cambodian agarwood. Select a family to explore
          its signature notes and creations.
        </p>
      </div>

      {/* 5 Fragrance Family Cards */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {FRAGRANCE_FAMILIES.map((family) => (
          <FragranceFamilyCard key={family.slug} family={family} />
        ))}
      </div>

      {/* Detailed Sections per Family */}
      <div className="mt-16 space-y-16">
        {FRAGRANCE_FAMILIES.map((family) => {
          const familyProducts = PERFUME_CATALOG.filter(
            (p) => p.familySlug === family.slug,
          );
          return (
            <section
              key={family.slug}
              className="rounded-3xl border border-border bg-accent/45 p-6 shadow-soft sm:p-8"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 lg:flex-row lg:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
                    {family.tagline}
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold text-primary sm:text-3xl">
                    {family.name} Collection
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                    {family.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {family.notesPreview.map((note) => (
                      <span
                        key={note}
                        className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-semibold text-primary"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/collections/${family.slug}`}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-secondary"
                >
                  Open {family.name}
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {familyProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
