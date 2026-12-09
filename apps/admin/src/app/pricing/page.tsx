'use client';

import { ADMIN_PRODUCTS } from '@/lib/admin-data';
import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';

export default function AdminPricingPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Relational Multi-Country Price Matrix
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
            Country-Wise Selling Prices
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manually configured fixed prices per country and variant (no volatile live FX
            auto-conversion).
          </p>
        </div>

        <Button onClick={() => notify.success('Country price matrix saved.')}>
          Save Price Matrix
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 pr-4">Fragrance &amp; Size</th>
              <th className="pb-3 pr-4">SKU</th>
              <th className="pb-3 pr-4">🇮🇳 India (INR)</th>
              <th className="pb-3 pr-4">🇦🇪 UAE (AED)</th>
              <th className="pb-3 pr-4">🇶🇦 Qatar (QAR)</th>
              <th className="pb-3">🇺🇸 USA (USD)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {ADMIN_PRODUCTS.flatMap((p) =>
              p.variants.map((v) => (
                <tr key={v.sku} className="hover:bg-accent/35">
                  <td className="py-3 pr-4 font-semibold text-primary">
                    {p.name} ({v.size})
                  </td>
                  <td className="py-3 pr-4 text-muted-foreground">{v.sku}</td>
                  <td className="py-3 pr-4 font-bold text-primary">
                    ₹{v.inr.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 font-bold text-primary">AED {v.aed}</td>
                  <td className="py-3 pr-4 font-bold text-primary">QAR {v.qar}</td>
                  <td className="py-3 font-bold text-primary">${v.usd}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
