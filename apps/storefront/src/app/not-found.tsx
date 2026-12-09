import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <div className="rounded-3xl border border-border bg-card p-10 shadow-card">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent px-3.5 py-1 text-xs font-semibold text-primary">
          <Sparkles className="size-3.5 text-secondary" />
          404 • Page Not Found
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-primary sm:text-4xl">
          This Page Is Not in Our Atelier
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you are looking for may have moved. Looking for the Admin Dashboard?
          It runs on{' '}
          <a
            href="http://localhost:3001"
            className="font-semibold text-primary underline"
          >
            http://localhost:3001
          </a>
          .
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
          >
            <ArrowLeft className="size-4" />
            Return to Homepage
          </Link>
          <a
            href="http://localhost:3001"
            className="inline-flex h-11 items-center rounded-xl border border-border bg-background px-5 text-xs font-semibold text-primary hover:bg-accent"
          >
            Open Admin Dashboard (Port 3001)
          </a>
        </div>
      </div>
    </main>
  );
}
