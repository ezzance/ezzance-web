'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/store-context';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';

export default function CartPage() {
  const {
    country,
    cart,
    subtotal,
    shippingFee,
    total,
    formatPrice,
    updateQuantity,
    removeFromCart,
    getCartItemUnitPrice,
    getCartItemImage,
  } = useStore();

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto inline-flex size-16 items-center justify-center rounded-full border border-border bg-accent text-primary">
          <ShoppingBag className="size-7" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-primary sm:text-4xl">
          Your Shopping Bag Is Empty
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Discover our curated collection of high-oil inspired creations across Fresh,
          Floral, Woody, Oud, and Oriental fragrance families.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card hover:bg-secondary"
        >
          Explore Collection <ArrowRight className="size-4" />
        </Link>
      </main>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    country.freeShippingThreshold - subtotal,
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Ezzance Shopping Bag
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-primary sm:text-4xl">
          Your Selected Creations
        </h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Line Items */}
        <div className="space-y-4 lg:col-span-8">
          {/* Free Shipping Progress Banner */}
          <div className="flex items-center gap-3 rounded-xl border border-border bg-accent/70 px-4 py-3 text-xs text-primary">
            <Truck className="size-4 shrink-0 text-secondary" />
            {remainingForFreeShipping === 0 ? (
              <span>
                You have unlocked <strong>Complimentary Insured Shipping</strong> in{' '}
                {country.name}!
              </span>
            ) : (
              <span>
                Add <strong>{formatPrice(remainingForFreeShipping)}</strong> more to unlock{' '}
                <strong>Complimentary Insured Shipping</strong> in {country.name}.
              </span>
            )}
          </div>

          {cart.map((item) => {
            const unitPrice = getCartItemUnitPrice(item);
            const lineTotal = unitPrice * item.quantity;
            const imageUrl = getCartItemImage(item);

            return (
              <div
                key={item.variantId}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex items-center gap-4">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-accent/55"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <PerfumeBottleVisual
                        style={item.bottleStyle}
                        variant="compact"
                      />
                    )}
                  </Link>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                      {item.familyName} • {item.size} ({item.concentration})
                    </p>
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="mt-1 block font-display text-lg font-semibold text-primary hover:text-secondary"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      SKU: {item.sku} • Unit Price: {formatPrice(unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="inline-flex h-10 items-center rounded-lg border border-border bg-background px-2">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1.5 text-primary hover:text-secondary"
                    >
                      <Minus className="size-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-primary">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1.5 text-primary hover:text-secondary"
                    >
                      <Plus className="size-3.5" />
                    </button>
                  </div>

                  <span className="font-sans text-base font-bold text-primary">
                    {formatPrice(lineTotal)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.variantId)}
                    aria-label="Remove item"
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold text-primary">
              Order Summary
            </h2>
            <p className="mt-1 text-xs font-medium text-muted-foreground">
              Region: {country.flag} {country.name} ({country.currency})
            </p>

            <dl className="mt-6 space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-primary">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Insured Shipping</dt>
                <dd className="font-semibold text-secondary">
                  {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
                <dt>Total ({country.currency})</dt>
                <dd className="text-lg">{formatPrice(total)}</dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card hover:bg-secondary"
            >
              Proceed to Checkout
              <ArrowRight className="size-4" />
            </Link>

            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-secondary" />
              <span>Checkout powered by {country.paymentLabel}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
