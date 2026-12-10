'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '@/context/store-context';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';

export function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cart,
    cartCount,
    subtotal,
    shippingFee,
    total,
    country,
    formatPrice,
    updateQuantity,
    removeFromCart,
    getCartItemUnitPrice,
    getCartItemImage,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, country.freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / country.freeShippingThreshold) * 100),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 touch-none overscroll-none bg-primary/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      {/* Right-Side Drawer Panel (leaves a visible gap on the left on mobile so background products remain visible) */}
      <aside className="relative z-10 flex h-full w-[85vw] max-w-md flex-col border-l border-border bg-background shadow-elevated">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="size-5 text-primary" />
            <h2 className="font-display text-lg font-semibold text-primary">
              Your Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-primary transition-colors hover:border-secondary hover:bg-accent"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="border-b border-border bg-accent/55 px-5 py-3">
          <div className="flex items-center text-xs text-primary">
            {remainingForFreeShipping === 0 && cart.length > 0 ? (
              <span>
                You&apos;ve unlocked <strong>complimentary shipping</strong> in {country.name}!
              </span>
            ) : (
              <span>
                Add <strong>{formatPrice(remainingForFreeShipping)}</strong> more for free shipping in{' '}
                {country.name}
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-secondary transition-all duration-300"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex size-16 items-center justify-center rounded-full border border-border bg-card text-secondary shadow-soft">
                <ShoppingBag className="size-7" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-primary">
                Your Bag is Empty
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground">
                Explore our signature perfumes, pure musk oils, and home ambience sprays to begin
                your collection.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-secondary"
              >
                Explore Fragrances
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => {
                const unitPrice = getCartItemUnitPrice(item);
                const lineTotal = unitPrice * item.quantity;
                const imageUrl = getCartItemImage(item);

                return (
                  <li
                    key={item.variantId}
                    className="flex gap-3.5 rounded-xl border border-border bg-card p-3 shadow-2xs"
                  >
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={closeCart}
                      className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-b from-background to-accent/60"
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={item.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="p-1.5">
                          <PerfumeBottleVisual
                            style={item.bottleStyle}
                            variant="compact"
                            subtitle=""
                            sizeLabel=""
                          />
                        </div>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.productSlug}`}
                            onClick={closeCart}
                            className="line-clamp-1 font-display text-sm font-semibold text-foreground hover:text-secondary"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {item.size} &bull; {item.concentration}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          aria-label={`Remove ${item.productName}`}
                          className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        {/* Quantity Controls */}
                        <div className="inline-flex items-center rounded-lg border border-border bg-background">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="inline-flex size-7 items-center justify-center text-primary hover:bg-accent"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold text-primary">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="inline-flex size-7 items-center justify-center text-primary hover:bg-accent"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-primary">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div className="border-t border-border bg-card px-5 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Shipping ({country.name})</span>
                <span className="font-semibold text-foreground">
                  {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border/70 pt-2 text-sm font-bold text-primary">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-xs font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-secondary"
              >
                Proceed to Checkout
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border bg-background text-xs font-semibold text-primary transition-colors hover:border-secondary hover:bg-accent/50"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
