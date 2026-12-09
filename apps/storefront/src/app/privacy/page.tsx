export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
        Legal &amp; Data Protection
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
        Privacy Policy
      </h1>
      <div className="mt-8 space-y-6 rounded-3xl border border-border bg-card p-6 text-sm leading-relaxed text-muted-foreground shadow-soft sm:p-10">
        <section>
          <h2 className="font-display text-xl font-semibold text-primary">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            Ezzance Perfume Fragrance collects only the customer profile, shipping
            address, and order history details required to fulfill your multi-country
            orders and provide concierge support.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-primary">
            2. Zero Card Data Storage
          </h2>
          <p className="mt-2">
            All payments are processed directly through PCI-DSS Level 1 certified gateways
            (Razorpay for India and Stripe for international markets). Ezzance never stores
            card numbers, CVVs, or UPI PINs on our servers.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-semibold text-primary">
            3. Cookies &amp; Regional Preferences
          </h2>
          <p className="mt-2">
            We use HTTP-only authentication cookies for secure sessions and local storage
            preferences to remember your chosen country, currency, and shopping bag.
          </p>
        </section>
      </div>
    </main>
  );
}
