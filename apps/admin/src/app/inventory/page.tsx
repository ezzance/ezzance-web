'use client';

import { ADMIN_PRODUCTS } from '@/lib/admin-data';
import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';

export default function AdminInventoryPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Stock &amp; Batch Ledger
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Inventory Management
        </h1>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 pr-4">SKU</th>
              <th className="pb-3 pr-4">Fragrance</th>
              <th className="pb-3 pr-4">Size</th>
              <th className="pb-3 pr-4">Available Stock</th>
              <th className="pb-3 pr-4">Health</th>
              <th className="pb-3 text-right">Quick Restock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {ADMIN_PRODUCTS.flatMap((p) =>
              p.variants.map((v) => (
                <tr key={v.sku} className="hover:bg-accent/35">
                  <td className="py-3.5 pr-4 font-bold text-primary">{v.sku}</td>
                  <td className="py-3.5 pr-4 font-semibold text-foreground">{p.name}</td>
                  <td className="py-3.5 pr-4">{v.size}</td>
                  <td className="py-3.5 pr-4 font-bold text-primary">{v.stock} units</td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                        v.stock <= 15
                          ? 'bg-secondary text-secondary-foreground'
                          : 'bg-accent text-primary'
                      }`}
                    >
                      {v.stock <= 15 ? 'Low Batch' : 'Healthy'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        notify.success(`Restock transaction logged for ${v.sku}.`)
                      }
                    >
                      +25 Units
                    </Button>
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
