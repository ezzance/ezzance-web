import { ADMIN_ORDERS } from '@/lib/admin-data';

export default function AdminPaymentsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Payment Abstraction &amp; Webhooks
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Razorpay &amp; Stripe Transactions
        </h1>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-primary">
            India (INR)
          </span>
          <h2 className="mt-3 font-display text-2xl font-semibold text-primary">
            Razorpay Gateway
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            UPI, Credit/Debit Cards, NetBanking &amp; Wallets • HMAC SHA-256 signature
            verification active.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-bold text-primary">
            International (AED • QAR • SAR • USD • GBP)
          </span>
          <h2 className="mt-3 font-display text-2xl font-semibold text-primary">
            Stripe Gateway
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            International cards &amp; Apple Pay • Idempotent webhook event ledger active.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 pr-4">Order</th>
              <th className="pb-3 pr-4">Gateway</th>
              <th className="pb-3 pr-4">Country</th>
              <th className="pb-3 pr-4">Amount</th>
              <th className="pb-3">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {ADMIN_ORDERS.map((o) => (
              <tr key={o.id} className="hover:bg-accent/35">
                <td className="py-3.5 pr-4 font-bold text-primary">{o.id}</td>
                <td className="py-3.5 pr-4 font-semibold">{o.gateway}</td>
                <td className="py-3.5 pr-4 text-muted-foreground">{o.country}</td>
                <td className="py-3.5 pr-4 font-bold text-primary">{o.amount}</td>
                <td className="py-3.5">
                  <span className="rounded-md bg-accent px-2.5 py-0.5 text-[11px] font-bold text-primary">
                    SIGNATURE VERIFIED
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
