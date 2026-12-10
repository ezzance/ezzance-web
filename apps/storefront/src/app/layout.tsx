import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Ezzance Perfume Fragrance | Signature Atelier',
    template: '%s | Ezzance Perfume Fragrance',
  },
  description:
    'A curated collection of high-quality inspired fragrances, crafted for every mood, occasion and personality.',
};

export const viewport: Viewport = {
  themeColor: '#F7EEE4',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${inter.variable}`}>
      <body
        suppressHydrationWarning
        className="flex min-h-dvh flex-col bg-background font-sans text-foreground"
      >
        <Providers>
          <Suspense fallback={<div className="h-28 border-b border-border bg-background" />}>
            <SiteHeader />
          </Suspense>
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
