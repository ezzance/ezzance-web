'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { notify } from '@/lib/notify';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || password.length < 8) {
      notify.error('Password must be at least 8 characters.');
      return;
    }
    notify.success('Account created! Welcome to Ezzance Signature Atelier.');
    router.push('/account');
  };

  return (
    <main className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
      <div className="rounded-3xl border border-border bg-card p-7 shadow-card sm:p-9">
        <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Join The Atelier
        </p>
        <h1 className="mt-2 text-center font-display text-3xl font-semibold text-primary">
          Create Your Account
        </h1>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Enjoy early access to limited batch releases and faster multi-country checkout.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary">Full Name *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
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
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-primary">
              Password (min 8 characters) *
            </span>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-secondary"
          >
            <Sparkles className="size-4" />
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}
