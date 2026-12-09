'use client';

import Link from 'next/link';
import { ArrowLeft, Package } from 'lucide-react';
import { useStore } from '@/context/store-context';

export default function OrdersHistoryPage() {
  const { orders } = useStore();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to My Account
      </Link>

      <div className="mt-4 border-b border-border pb-6">
        <h1 className="font-display text-3xl font-semibold text-primary sm:text-4xl">
          Order History
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          View historical order price snapshots, payment statuses, and shipment tracking.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        {orders.map((order) => (
          <div
            key={order.id}
            className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <Package className="size-5 text-secondary" />
                <span className="font-sans text-base font-bold text-primary">
                  {order.orderNumber}
                </span>
                <span className="rounded-md bg-accent px-2.5 py-0.5 text-xs font-bold text-primary">
                  {order.status}
                </span>
                <span className="rounded-md border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {order.paymentGateway} • {order.paymentStatus}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-sans text-base font-bold text-primary">
                  {order.currency} {order.total.toLocaleString()}
                </span>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-secondary"
                >
                  Order Details
                </Link>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {order.items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-primary">{item.productName}</p>
                    <p className="text-muted-foreground">
                      {item.size} • SKU: {item.sku} • Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-primary">
                    {order.currency} {item.lineTotal.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
