export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
        Atelier Policies
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
        Terms, Shipping &amp; Returns
      </h1>
      <div className="mt-8 space-y-6 rounded-3xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground shadow-soft sm:p-10">
        <section>
          <h2 className="font-display text-xl font-semibold text-primary">
            1. Multi-Country Pricing
          </h2>
          <p className="mt-2">
            Product prices are configured per country and currency (INR, AED, QAR, SAR,
            USD, GBP) and verified server-side during checkout. Historical orders preserve
            their exact price snapshot at the time of purchase.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-primary">
            2. Insured Fragrance Dispatch
          </h2>
          <p className="mt-2">
            Orders are dispatched within 24–48 hours in protective hard-shell boxes.
            Damage in transit is covered 100% by our atelier replacement guarantee.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-primary">
            3. Inspired Fragrance Disclaimer
          </h2>
          <p className="mt-2">
            Ezzance creations are independent artisanal interpretations crafted in our own
            atelier. Designer brand references are used strictly to indicate olfactory
            character and inspiration.
          </p>
        </section>
      </div>
    </main>
  );
}
