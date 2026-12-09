'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { notify } from '@/lib/notify';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('aarav.mehta@example.com');
  const [password, setPassword] = useState('••••••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      notify.error('Please enter a valid email and password.');
      return;
    }
    notify.success('Welcome back to Ezzance Signature Atelier.');
    router.push('/account');
  };

  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
      <div className="rounded-3xl border border-border bg-card p-7 shadow-card sm:p-9">
        <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Member Access
        </p>
        <h1 className="mt-2 text-center font-display text-3xl font-semibold text-primary">
          Sign In to Your Atelier
        </h1>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Access your orders, saved fragrances, and multi-country addresses.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary">Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-primary">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
          >
            <Lock className="size-4" />
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          New to Ezzance?{' '}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </main>
  );
}
