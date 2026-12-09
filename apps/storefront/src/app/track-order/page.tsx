'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, PackageSearch, Truck } from 'lucide-react';
import { useStore } from '@/context/store-context';

export default function TrackOrderPage() {
  const { orders } = useStore();
  const [orderInput, setOrderInput] = useState(orders[0]?.orderNumber ?? 'EZ-2026-1042');
  const matched =
    orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === orderInput.trim().toLowerCase() ||
        o.id.toLowerCase() === orderInput.trim().toLowerCase(),
    ) ?? orders[0];

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
        Real-Time Logistics
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-primary sm:text-5xl">
        Track Your Atelier Shipment
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Enter your Ezzance order number (for example{' '}
        <strong className="text-primary">EZ-2026-1042</strong>) to inspect live
        fulfillment milestones.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <PackageSearch className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-secondary" />
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="EZ-2026-1042"
            className="h-12 w-full rounded-xl border border-border bg-card pl-12 pr-4 text-sm text-foreground shadow-2xs focus:border-secondary focus:outline-none"
          />
        </div>
        {matched && (
          <Link
            href={`/account/orders/${matched.id}`}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
          >
            Open Full Order Snapshot
          </Link>
        )}
      </div>

      {matched && (
        <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                Tracking Order
              </span>
              <h2 className="font-sans text-xl font-bold text-primary">
                {matched.orderNumber}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-primary">
              <Truck className="size-4 text-secondary" />
              Status: {matched.status}
            </span>
          </div>

          <ol className="mt-6 space-y-4 text-sm">
            {[
              {
                title: 'Order Confirmed & Payment Verified',
                detail: `Verified via ${matched.paymentGateway} (${matched.currency} ${matched.total.toLocaleString()})`,
                done: true,
              },
              {
                title: 'Atelier Quality Inspection & Protective Packaging',
                detail: 'Flacons sealed in temperature-insulated luxury presentation box',
                done: true,
              },
              {
                title: 'Dispatched via Insured Priority Air Courier',
                detail: `Destination: ${matched.shippingAddress.city}, ${matched.shippingAddress.countryName}`,
                done: matched.status === 'SHIPPED' || matched.status === 'DELIVERED',
              },
              {
                title: 'Delivered to Recipient',
                detail: matched.shippingAddress.fullName,
                done: matched.status === 'DELIVERED',
              },
            ].map((m) => (
              <li
                key={m.title}
                className="flex items-start gap-3 rounded-xl border border-border bg-background p-4"
              >
                <CheckCircle2
                  className={`mt-0.5 size-5 shrink-0 ${
                    m.done ? 'text-primary' : 'text-muted-foreground/35'
                  }`}
                />
                <div>
                  <p className="font-semibold text-primary">{m.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{m.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </main>
  );
}
