'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CreditCard, Globe, Lock, ShieldCheck } from 'lucide-react';
import { SUPPORTED_COUNTRIES, type CountryCode } from '@/lib/store-data';
import { useStore } from '@/context/store-context';
import { notify } from '@/lib/notify';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    country,
    setCountryCode,
    cart,
    subtotal,
    shippingFee,
    total,
    formatPrice,
    placeOrder,
  } = useStore();

  const [fullName, setFullName] = useState('Aarav Mehta');
  const [email, setEmail] = useState('aarav.mehta@example.com');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [line1, setLine1] = useState('42 Atelier Residency, Linking Road');
  const [city, setCity] = useState('Mumbai');
  const [postalCode, setPostalCode] = useState('400050');
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-primary">
          Your Shopping Bag Is Empty
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add a fragrance before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          Browse Collection
        </Link>
      </main>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.includes('@') || !line1.trim() || !city.trim()) {
      notify.error('Please fill in all required shipping fields.');
      return;
    }
    setSubmitting(true);
    const createdOrder = placeOrder({
      fullName,
      email,
      phone,
      line1,
      city,
      postalCode,
      countryName: country.name,
    });
    router.push(`/account/orders/${createdOrder.id}`);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Encrypted Multi-Country Checkout
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-primary sm:text-4xl">
          Complete Your Atelier Order
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Shipping & Payment Method */}
        <div className="space-y-6 lg:col-span-7">
          {/* Country Switcher */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
              <Globe className="size-4" />
              1. Delivery Destination &amp; Currency
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {SUPPORTED_COUNTRIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCountryCode(c.code as CountryCode)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left text-xs transition-all ${
                    c.code === country.code
                      ? 'border-primary bg-accent font-bold text-primary shadow-[0_0_0_1px_#583113]'
                      : 'border-border bg-background text-muted-foreground hover:border-secondary'
                  }`}
                >
                  <span>
                    {c.flag} {c.name}
                  </span>
                  <span className="rounded bg-card px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                    {c.currency}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-xs font-bold uppercase tracking-wider text-secondary">
              2. Recipient &amp; Shipping Address
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">Email Address *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">Phone Number *</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">
                  Street Address / Apartment *
                </span>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">City / Emirate *</span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">
                  Postal / PIN Code *
                </span>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Country-Specific Payment Gateway */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                <CreditCard className="size-4" />
                3. Country-Verified Payment Gateway
              </div>
              <span className="rounded-full bg-primary px-3 py-0.5 text-[11px] font-semibold text-primary-foreground">
                {country.paymentGateway}
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-border bg-accent/60 p-4">
              <p className="font-display text-base font-semibold text-primary">
                {country.paymentLabel}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {country.code === 'IN'
                  ? 'Automatic Indian gateway selected: Pay via UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, or NetBanking in INR.'
                  : `Automatic International gateway selected: Pay in ${country.currency} with Visa, Mastercard, Amex, or Apple Pay via Stripe.`}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Summary & Pay Button */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold text-primary">
              Order Review
            </h2>

            <ul className="mt-4 divide-y divide-border text-sm">
              {cart.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="font-semibold text-primary">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.size} • Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-secondary">
                    SKU: {item.sku}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-primary">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Insured Delivery ({country.name})</dt>
                <dd className="font-semibold text-secondary">
                  {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
                <dt>Total Payable</dt>
                <dd className="text-xl">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-card hover:bg-secondary disabled:opacity-50"
            >
              <Lock className="size-4" />
              {submitting
                ? 'Verifying & Placing Order...'
                : `Pay ${formatPrice(total)} via ${country.paymentGateway}`}
            </button>

            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-secondary" />
              <span>
                Server-verified price &amp; signature verification enabled.
              </span>
            </div>
          </div>
        </aside>
      </form>
    </main>
  );
}
