'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { notify } from '@/lib/notify';
import { cn } from '@/lib/utils';

const FOOTER_LINK_SECTIONS = [
  {
    id: 'shop',
    title: 'Shop',
    links: [
      { href: '/shop', label: 'All Fragrances' },
      { href: '/shop?filter=bestsellers', label: 'Best Sellers' },
      { href: '/shop?filter=new', label: 'New Arrivals' },
      { href: '/shop?filter=limited', label: 'Limited Edition' },
      { href: '/track-order', label: 'Track Order' },
    ],
  },
  {
    id: 'collections',
    title: 'Collections',
    links: [
      { href: '/shop?gender=Men', label: "Men's Collection" },
      { href: '/shop?gender=Women', label: "Women's Collection" },
      { href: '/collections/oud', label: 'Oud Collection' },
      { href: '/collections/fresh-citrus', label: 'Fresh & Citrus' },
      { href: '/collections/oriental', label: 'Oriental & Amber' },
    ],
  },
  {
    id: 'about',
    title: 'About',
    links: [
      { href: '/about', label: 'Our Story' },
      { href: '/about#craft', label: 'Quality & Craft' },
      { href: '/contact', label: 'Contact Us' },
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms & Shipping' },
    ],
  },
];

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (id: string) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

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
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-10 lg:grid-cols-12">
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

          {/* Columns 2-4: Shop, Collections, About (Accordion dropdown on mobile, expanded on sm+) */}
          {FOOTER_LINK_SECTIONS.map((section) => {
            const isOpen = openSection === section.id;
            return (
              <div
                key={section.id}
                className="border-b border-border/70 pb-3 sm:border-0 sm:pb-0 lg:col-span-2"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between py-1 text-left sm:pointer-events-none sm:py-0"
                >
                  <h3 className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-primary">
                    {section.title}
                  </h3>
                  <ChevronDown
                    className={cn(
                      'size-4 text-primary transition-transform duration-200 sm:hidden',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>
                <ul
                  className={cn(
                    'mt-3 space-y-2.5 text-sm text-muted-foreground sm:mt-4 sm:block',
                    isOpen ? 'block' : 'hidden',
                  )}
                >
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="hover:text-primary">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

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
