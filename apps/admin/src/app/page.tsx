'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Boxes,
  CreditCard,
  Globe2,
  Package,
  Plus,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { ADMIN_ORDERS, ADMIN_PRODUCTS } from '@/lib/admin-data';
import { Button } from '@/components/ui/button';

const KPI_CARDS = [
  {
    title: 'Total Revenue (Multi-Currency)',
    value: '₹12,48,900',
    subtitle: '+18.4% vs last 30 days • INR, AED, QAR, USD',
    icon: TrendingUp,
  },
  {
    title: 'Total Orders',
    value: '356',
    subtitle: '28 awaiting dispatch • 98.6% payment success',
    icon: ShoppingCart,
  },
  {
    title: 'Active Fragrances & Variants',
    value: '62 / 186 SKUs',
    subtitle: '30ml, 50ml & 100ml across 5 families',
    icon: Package,
  },
  {
    title: 'Registered Customers',
    value: '1,240',
    subtitle: 'India (64%) • UAE (21%) • Qatar & GCC (15%)',
    icon: Users,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Ezzance Atelier Operations
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-primary sm:text-4xl">
            Executive Store Overview
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Real-time multi-country sales, country-specific pricing, inventory health, and
            order fulfillment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/pricing">
            <Button variant="outline" size="default">
              <Globe2 className="size-4 text-secondary" />
              Country Pricing
            </Button>
          </Link>
          <Link href="/products">
            <Button variant="default" size="default">
              <Plus className="size-4" />
              New Fragrance
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map(({ title, value, subtitle, icon: Icon }) => (
          <div
            key={title}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground">{title}</span>
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon className="size-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-semibold text-primary sm:text-3xl">
              {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          </div>
        ))}
      </div>

      {/* Recent Multi-Country Orders + Low Stock Alerts */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Orders Table */}
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft xl:col-span-8">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-primary">
                Recent Multi-Country Orders
              </h2>
              <p className="text-xs text-muted-foreground">
                Verified via Razorpay (India) and Stripe (UAE, Qatar, International)
              </p>
            </div>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-primary"
            >
              Manage All <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="pb-3 pr-4">Order #</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Country</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3 pr-4">Gateway</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {ADMIN_ORDERS.map((order) => (
                  <tr key={order.id} className="hover:bg-accent/35">
                    <td className="py-3.5 pr-4 font-bold text-primary">{order.id}</td>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-foreground">{order.customer}</p>
                      <p className="text-[11px] text-muted-foreground">{order.email}</p>
                    </td>
                    <td className="py-3.5 pr-4 text-muted-foreground">{order.country}</td>
                    <td className="py-3.5 pr-4 font-bold text-primary">{order.amount}</td>
                    <td className="py-3.5 pr-4">
                      <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-primary">
                        {order.gateway}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className="rounded-md bg-accent px-2.5 py-1 text-[11px] font-bold text-primary">
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock & Quick Actions */}
        <section className="space-y-6 xl:col-span-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-primary">
                Limited Batch Stock Alerts
              </h2>
              <Boxes className="size-4 text-secondary" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Variants with fewer than 15 flacons remaining
            </p>

            <ul className="mt-4 space-y-3 text-xs">
              {ADMIN_PRODUCTS.flatMap((p) =>
                p.variants
                  .filter((v) => v.stock <= 15)
                  .map((v) => ({ product: p.name, ...v })),
              ).map((item) => (
                <li
                  key={item.sku}
                  className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-primary">{item.product}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.size} • SKU: {item.sku}
                    </p>
                  </div>
                  <span className="rounded-md bg-accent px-2.5 py-1 font-bold text-primary">
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="/inventory"
              className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-border bg-background py-2 text-xs font-semibold text-primary hover:bg-accent"
            >
              Open Inventory Ledger →
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-accent/65 p-6 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
              <Sparkles className="size-4" />
              Payment Gateways
            </div>
            <h3 className="mt-2 font-display text-lg font-semibold text-primary">
              Country Routing Active
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Indian checkouts route to <strong>Razorpay (INR)</strong>. UAE, Qatar, Saudi
              Arabia, US &amp; UK checkouts route to <strong>Stripe</strong> with
              server-side signature verification.
            </p>
            <Link
              href="/payments"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-secondary"
            >
              <CreditCard className="size-3.5" /> Inspect Payment Logs →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
