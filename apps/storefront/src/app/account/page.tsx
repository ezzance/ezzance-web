'use client';

import Link from 'next/link';
import { Heart, MapPin, Package, User } from 'lucide-react';
import { useStore } from '@/context/store-context';

export default function AccountPage() {
  const { country, orders, wishlist } = useStore();

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Private Member Profile
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-primary sm:text-4xl">
            Welcome, Aarav Mehta
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            aarav.mehta@example.com • Preferred Region:{' '}
            <strong className="text-primary">
              {country.flag} {country.name} ({country.currency})
            </strong>
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-semibold text-primary hover:border-secondary"
        >
          Switch Account
        </Link>
      </div>

      {/* Quick Navigation Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/account/orders"
          className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-card"
        >
          <Package className="size-6 text-secondary" />
          <h2 className="mt-4 font-display text-xl font-semibold text-primary">
            Order History
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {orders.length} orders placed • Track shipments &amp; invoices
          </p>
        </Link>

        <Link
          href="/account/addresses"
          className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-card"
        >
          <MapPin className="size-6 text-secondary" />
          <h2 className="mt-4 font-display text-xl font-semibold text-primary">
            Saved Addresses
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage delivery addresses in India, UAE &amp; Qatar
          </p>
        </Link>

        <Link
          href="/shop?filter=wishlist"
          className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-card"
        >
          <Heart className="size-6 text-secondary" />
          <h2 className="mt-4 font-display text-xl font-semibold text-primary">
            Saved Scents
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {wishlist.length} fragrances saved in your personal vault
          </p>
        </Link>

        <Link
          href="/track-order"
          className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-card"
        >
          <User className="size-6 text-secondary" />
          <h2 className="mt-4 font-display text-xl font-semibold text-primary">
            Live Order Tracker
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Look up any order by number &amp; delivery status
          </p>
        </Link>
      </div>

      {/* Recent Orders Preview */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-primary">
            Recent Orders
          </h2>
          <Link
            href="/account/orders"
            className="text-xs font-semibold text-secondary hover:text-primary"
          >
            View All Orders →
          </Link>
        </div>

        <div className="mt-5 space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-sans text-sm font-bold text-primary">
                    {order.orderNumber}
                  </span>
                  <span className="rounded-md bg-accent px-2.5 py-0.5 text-[11px] font-bold text-primary">
                    {order.status}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {order.items.map((i) => `${i.productName} (${i.size})`).join(', ')}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-sans text-sm font-bold text-primary">
                  {order.currency} {order.total.toLocaleString()}
                </span>
                <Link
                  href={`/account/orders/${order.id}`}
                  className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
