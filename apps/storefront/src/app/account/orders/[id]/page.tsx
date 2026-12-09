'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/store-context';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';

const STEPS = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === params.id || o.orderNumber === params.id);

  if (!order) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-primary">
          Order Not Found
        </h1>
        <Link
          href="/account/orders"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Orders
        </Link>
      </main>
    );
  }

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to Order History
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Order Snapshot &amp; Live Status
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-primary sm:text-4xl">
            Order {order.orderNumber}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Placed on {new Date(order.createdAt).toLocaleString()} • Paid via{' '}
            {order.paymentGateway}
          </p>
        </div>

        <span className="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground">
          {order.status}
        </span>
      </div>

      {/* Lifecycle Stepper */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STEPS.map((step, idx) => {
          const done = idx <= currentStepIdx;
          return (
            <div
              key={step}
              className={`rounded-xl border p-4 ${
                done
                  ? 'border-primary bg-accent font-semibold text-primary'
                  : 'border-border bg-card text-muted-foreground/60'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>0{idx + 1}</span>
                {done && <CheckCircle2 className="size-4 text-primary" />}
              </div>
              <p className="mt-2 font-display text-sm font-semibold">{step}</p>
            </div>
          );
        })}
      </div>

      {/* Items + Address */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-display text-xl font-semibold text-primary">
            Historical Order Item Snapshots
          </h2>
          {order.items.map((item) => (
            <div
              key={item.variantId}
              className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-16 items-center justify-center rounded-xl border border-border bg-accent/55">
                  <PerfumeBottleVisual style={item.bottleStyle} variant="compact" />
                </div>
                <div>
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="font-display text-base font-semibold text-primary hover:text-secondary"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs font-medium text-secondary">
                    {item.size} ({item.concentration}) • SKU: {item.sku}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Qty {item.quantity} × {order.currency}{' '}
                    {item.unitPrice.toLocaleString()}
                  </p>
                </div>
              </div>
              <span className="font-sans text-sm font-bold text-primary">
                {order.currency} {item.lineTotal.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-primary">
              Delivery Destination
            </h2>
            <p className="mt-3 text-sm font-semibold text-primary">
              {order.shippingAddress.fullName}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {order.shippingAddress.line1}
              <br />
              {order.shippingAddress.city} — {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.countryName}
            </p>
            <p className="mt-2 text-xs font-medium text-secondary">
              {order.shippingAddress.phone} • {order.shippingAddress.email}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold text-primary">
              Payment Breakdown
            </h2>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-primary">
                  {order.currency} {order.subtotal.toLocaleString()}
                </dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Insured Shipping</dt>
                <dd className="font-semibold text-secondary">
                  {order.shippingFee === 0
                    ? 'Complimentary'
                    : `${order.currency} ${order.shippingFee}`}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2.5 text-sm font-bold text-primary">
                <dt>Total Paid ({order.paymentGateway})</dt>
                <dd>
                  {order.currency} {order.total.toLocaleString()}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-secondary" />
              <span>Signature verified • Insured air courier</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
