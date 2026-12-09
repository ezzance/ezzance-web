import { ADMIN_PRODUCTS } from '@/lib/admin-data';

export default function AdminVariantsPage() {
  const allVariants = ADMIN_PRODUCTS.flatMap((p) =>
    p.variants.map((v) => ({ productName: p.name, category: p.category, ...v })),
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          SKU &amp; Bottle Volume Architecture
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Product Variants (30ml / 50ml / 100ml)
        </h1>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 pr-4">SKU</th>
              <th className="pb-3 pr-4">Fragrance</th>
              <th className="pb-3 pr-4">Bottle Size</th>
              <th className="pb-3 pr-4">Concentration</th>
              <th className="pb-3 pr-4">Stock</th>
              <th className="pb-3">India (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {allVariants.map((v) => (
              <tr key={v.sku} className="hover:bg-accent/35">
                <td className="py-3.5 pr-4 font-bold text-primary">{v.sku}</td>
                <td className="py-3.5 pr-4 font-semibold text-foreground">
                  {v.productName}
                </td>
                <td className="py-3.5 pr-4">
                  <span className="rounded-md bg-accent px-2.5 py-0.5 font-bold text-primary">
                    {v.size}
                  </span>
                </td>
                <td className="py-3.5 pr-4 text-muted-foreground">{v.concentration}</td>
                <td className="py-3.5 pr-4 font-bold text-primary">{v.stock} units</td>
                <td className="py-3.5 font-semibold text-primary">
                  ₹{v.inr.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
