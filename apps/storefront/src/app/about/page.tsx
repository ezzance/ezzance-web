import Link from 'next/link';
import { ArrowRight, Award, Droplets, Globe2, Sparkles } from 'lucide-react';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';

const PILLARS = [
  {
    icon: Droplets,
    title: '25% – 30% Extrait Oil Concentration',
    description:
      'While commercial designer Eau de Toilette formulas use 8%–12% oil, every Ezzance creation is blended at Eau de Parfum and Extrait de Parfum concentration for 12–16+ hours of longevity.',
  },
  {
    icon: Sparkles,
    title: '45-Day Cold Maceration',
    description:
      'Each batch rests in temperature-controlled vats for 45 days so top citrus, floral hearts, and resinous oud or amber bases fuse into a seamless signature.',
  },
  {
    icon: Globe2,
    title: 'Botanicals From Grasse to Assam',
    description:
      'We source Calabrian bergamot, Grasse grandiflorum jasmine, Mysore sandalwood, Madagascar bourbon vanilla, and aged Cambodian & Assam agarwood.',
  },
  {
    icon: Award,
    title: 'Ethical, IFRA-Certified & Cruelty-Free',
    description:
      'All Ezzance formulations comply with international IFRA standards, are 100% vegan and cruelty-free, and contain zero parabens or phthalates.',
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Hero Story */}
      <div className="grid items-center gap-10 rounded-3xl border border-border bg-gradient-to-br from-card via-accent/65 to-accent p-8 shadow-card sm:p-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            The Ezzance Signature Atelier
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-primary sm:text-5xl">
            Sculpting Accessible Luxury Inspired by the World&apos;s Greatest Icons
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Ezzance Perfume Fragrance was founded on a simple conviction: extraordinary fine
            perfumery should be defined by what is inside the flacon—not a 10x retail markup.
            Our master perfumers study iconic olfactory architectures and reinterpret them
            with higher oil concentrations and climate-tested longevity.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
            >
              Explore Our Creations <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/collections"
              className="inline-flex h-11 items-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-primary hover:border-secondary"
            >
              Discover Fragrance Families
            </Link>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div className="h-72 w-72">
            <PerfumeBottleVisual
              brandTitle="EZZANCE"
              subtitle="ATELIER PRIVÉ"
              sizeLabel="EXTRAIT DE PARFUM"
              variant="limited"
            />
          </div>
        </div>
      </div>

      {/* Craftsmanship Pillars */}
      <section id="craft" className="mt-16">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Quality &amp; Craft
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-4xl">
          How Every Flacon Is Crafted
        </h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {PILLARS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft"
            >
              <div className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-accent text-primary">
                <Icon className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-primary">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
