const CMS_PAGES = [
  { title: 'Our Fragrance Story (About Page)', slug: '/about', updated: '2026-11-21' },
  { title: 'Terms, Multi-Country Shipping & Returns', slug: '/terms', updated: '2026-11-21' },
  { title: 'Privacy & Data Protection Policy', slug: '/privacy', updated: '2026-11-21' },
  { title: 'Contact & Atelier Dispatch Hubs', slug: '/contact', updated: '2026-11-21' },
];

export default function AdminCmsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Editorial &amp; Policy Pages
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          CMS Content Management
        </h1>
      </div>

      <div className="grid gap-4">
        {CMS_PAGES.map((page) => (
          <div
            key={page.slug}
            className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div>
              <h2 className="font-display text-lg font-semibold text-primary">
                {page.title}
              </h2>
              <p className="text-xs text-muted-foreground">
                Route: <strong>{page.slug}</strong> • Last updated {page.updated}
              </p>
            </div>
            <span className="rounded-md bg-accent px-3 py-1 text-xs font-bold text-primary">
              Published
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
