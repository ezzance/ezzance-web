'use client';

import { useEffect } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';

const ADMIN_APP_URL =
  process.env.NEXT_PUBLIC_ADMIN_URL ?? 'http://localhost:3001';

/**
 * Convenience redirect route on the Storefront (`localhost:3000/admin`).
 * Because Ezzance uses a separate Admin Next.js app on port 3001 (`apps/admin`),
 * visiting `/admin` on the storefront automatically redirects to the Admin app.
 */
export default function StorefrontAdminRedirectPage() {
  useEffect(() => {
    window.location.replace(ADMIN_APP_URL);
  }, []);

  return (
    <main className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
        <div className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
          <ShieldCheck className="size-6" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Ezzance Atelier Admin
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-primary">
          Redirecting to Admin Dashboard...
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          The Ezzance Admin Dashboard runs as a dedicated application at{' '}
          <strong className="text-primary">{ADMIN_APP_URL}</strong>.
        </p>
        <a
          href={ADMIN_APP_URL}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
        >
          Open Admin Dashboard ({ADMIN_APP_URL})
          <ArrowRight className="size-4" />
        </a>
      </div>
    </main>
  );
}
