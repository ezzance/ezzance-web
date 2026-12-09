const COUNTRY_REVENUE = [
  { country: '🇮🇳 India (INR)', orders: 228, revenue: '₹7,98,400', share: 64 },
  { country: '🇦🇪 United Arab Emirates (AED)', orders: 74, revenue: 'AED 11,420', share: 21 },
  { country: '🇶🇦 Qatar (QAR)', orders: 32, revenue: 'QAR 5,180', share: 9 },
  { country: '🇺🇸 USA & UK (USD / GBP)', orders: 22, revenue: '$1,890', share: 6 },
];

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Business Intelligence
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Sales &amp; Multi-Country Revenue Analytics
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-xl font-semibold text-primary">
            Revenue Share by Market
          </h2>
          <div className="mt-5 space-y-4">
            {COUNTRY_REVENUE.map((row) => (
              <div key={row.country}>
                <div className="flex justify-between text-xs font-semibold text-primary">
                  <span>{row.country}</span>
                  <span>
                    {row.revenue} ({row.orders} orders • {row.share}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-accent">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${row.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-xl font-semibold text-primary">
            Top Performing Creations
          </h2>
          <ol className="mt-5 space-y-3 text-xs">
            {[
              { name: 'Tom Ford Oud Wood (50ml & 100ml)', sold: '142 flacons' },
              { name: 'Creed Silver Mountain Water (50ml)', sold: '128 flacons' },
              { name: 'Maison Rouge 540 Extrait (50ml)', sold: '114 flacons' },
              { name: 'Dior Sauvage Elixir (50ml)', sold: '96 flacons' },
            ].map((item, idx) => (
              <li
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3"
              >
                <span className="font-semibold text-primary">
                  0{idx + 1}. {item.name}
                </span>
                <span className="rounded-md bg-accent px-2.5 py-0.5 font-bold text-primary">
                  {item.sold}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
