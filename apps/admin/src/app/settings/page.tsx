'use client';

import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Global Configuration
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Store Settings
        </h1>
      </div>

      <div className="max-w-3xl space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-primary">Brand Name</span>
            <input
              type="text"
              defaultValue="Ezzance Perfume Fragrance"
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary">Concierge Email</span>
            <input
              type="email"
              defaultValue="concierge@ezzance.com"
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary">
              Default Domestic Market
            </span>
            <input
              type="text"
              defaultValue="India (INR ₹ • Razorpay)"
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-primary">
              International Markets
            </span>
            <input
              type="text"
              defaultValue="UAE, Qatar, Saudi Arabia, USA, UK (Stripe)"
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
            />
          </label>
        </div>

        <Button onClick={() => notify.success('Store settings saved.')}>
          Save Configuration
        </Button>
      </div>
    </div>
  );
}
