'use client';

import { useState } from 'react';
import { KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useAdminAuth } from '@/context/admin-auth-context';
import { Button } from '@/components/ui/button';

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('director@ezzance.com');
  const [password, setPassword] = useState('EzzanceAdmin@2026');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-br from-background via-accent/45 to-background px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-7 shadow-elevated sm:p-9">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-border bg-accent text-primary">
            <ShieldCheck className="size-6" />
          </span>

          <img
            src="/images/logo.png"
            alt="Ezzance Perfume Fragrance"
            className="mt-4 h-11 w-auto object-contain"
          />

          <h1 className="mt-5 font-display text-2xl font-semibold text-primary sm:text-3xl">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Protected Role-Based Access Control (RBAC) for authorized Ezzance staff only.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-7 space-y-4">
          <label className="block">
            <span className="text-xs font-semibold text-primary">Admin Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="director@ezzance.com"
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
              placeholder="••••••••••••"
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
            />
          </label>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="mt-2 w-full"
          >
            <Lock className="size-4" />
            {submitting ? 'Verifying Credentials...' : 'Sign In to Admin Dashboard'}
          </Button>
        </form>

        {/* Seeded Admin Credentials Helper Box for Local Development */}
        <div className="mt-6 rounded-xl border border-border bg-accent/55 p-3.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-primary">
            <KeyRound className="size-3.5 text-secondary" />
            Seeded Super Admin Credentials (Neon DB)
          </div>
          <p className="mt-1 text-muted-foreground">
            Email: <code className="font-semibold text-primary">director@ezzance.com</code>
            <br />
            Password:{' '}
            <code className="font-semibold text-primary">EzzanceAdmin@2026</code>
          </p>
        </div>
      </div>
    </main>
  );
}
