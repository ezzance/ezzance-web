'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notify } from '@/lib/notify';

export function SiteFooter() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      notify.warning('Please enter a valid email address.');
      return;
    }
    notify.success('Welcome to the Ezzance Private Atelier list.');
    setEmail('');
  };

  return (
    <footer className="border-t border-border bg-accent/65 text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand Identity */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <img
                src="/images/logo.png"
                alt="Ezzance Perfume Fragrance"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              A curated atelier of luxury inspired fragrances, formulated with high-grade
              French parfum oils for extraordinary depth, projection, and longevity.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-medium text-primary">
              <span className="rounded-md border border-border bg-card px-2.5 py-1">
                Extrait &amp; EDP Concentration
              </span>
              <span className="rounded-md border border-border bg-card px-2.5 py-1">
                Cruelty-Free
              </span>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/shop" className="hover:text-primary">
                  All Fragrances
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=bestsellers" className="hover:text-primary">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=new" className="hover:text-primary">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=limited" className="hover:text-primary">
                  Limited Edition
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-primary">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Collections */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/shop?gender=Men" className="hover:text-primary">
                  Men&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/shop?gender=Women" className="hover:text-primary">
                  Women&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/collections/oud" className="hover:text-primary">
                  Oud Collection
                </Link>
              </li>
              <li>
                <Link href="/collections/fresh-citrus" className="hover:text-primary">
                  Fresh &amp; Citrus
                </Link>
              </li>
              <li>
                <Link href="/collections/oriental" className="hover:text-primary">
                  Oriental &amp; Amber
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: About */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              About
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-primary">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/about#craft" className="hover:text-primary">
                  Quality &amp; Craft
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary">
                  Terms &amp; Shipping
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Stay Updated Newsletter */}
          <div className="sm:col-span-2 lg:col-span-2">
            <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Stay Updated
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Get the latest limited batch releases and private atelier offers.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="h-10 w-full min-w-0 rounded-l-lg border border-r-0 border-border bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-secondary focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-r-lg bg-primary px-3 text-primary-foreground transition-colors hover:bg-secondary"
              >
                <ArrowRight className="size-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Social Icons */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} Ezzance Perfume Fragrance. All rights reserved.
          </p>
          <div className="flex items-center gap-5 font-medium text-primary">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-secondary"
            >
              Instagram
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-secondary"
            >
              Facebook
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-secondary"
            >
              YouTube
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-secondary"
            >
              TikTok
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
