'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/context/admin-auth-context';
import { notify } from '@/lib/notify';

interface StoreSettingsPayload {
  storeName?: string;
  tagline?: string;
  supportEmail?: string;
  whatsappCommunityUrl?: string | null;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export default function AdminSettingsPage() {
  const { admin, refreshSession } = useAdminAuth();
  const queryClient = useQueryClient();

  const [storeName, setStoreName] = useState('Ezzance Perfume Fragrance');
  const [tagline, setTagline] = useState('Sculpting Scents Inspired by Icons');
  const [supportEmail, setSupportEmail] = useState('concierge@ezzance.com');
  const [whatsappCommunityUrl, setWhatsappCommunityUrl] = useState('');

  const settingsQuery = useQuery<StoreSettingsPayload>({
    queryKey: ['admin', 'settings'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/settings`);
      if (!res.ok) throw new Error('Failed to load settings');
      const payload = (await res.json()) as { data?: StoreSettingsPayload };
      return payload.data ?? {};
    },
  });

  useEffect(() => {
    if (!settingsQuery.data) return;
    setStoreName(settingsQuery.data.storeName ?? 'Ezzance Perfume Fragrance');
    setTagline(settingsQuery.data.tagline ?? 'Sculpting Scents Inspired by Icons');
    setSupportEmail(settingsQuery.data.supportEmail ?? 'concierge@ezzance.com');
    setWhatsappCommunityUrl(settingsQuery.data.whatsappCommunityUrl ?? '');
  }, [settingsQuery.data]);

  const saveSettingsMutation = useMutation({
    mutationFn: async (payload: StoreSettingsPayload) => {
      const body = JSON.stringify(payload);
      const sendRequest = async (token?: string | null) =>
        fetch(`${API_BASE}/settings`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
          body,
        });

      let res = await sendRequest(admin?.accessToken);
      if (res.status === 401) {
        const refreshed = await refreshSession();
        if (refreshed) {
          res = await sendRequest(refreshed);
        }
      }

      if (!res.ok) {
        const errPayload = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(errPayload?.message ?? 'Failed to save settings');
      }

      return res.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      notify.success('Store settings saved.');
    },
    onError: (err) => {
      notify.error(err instanceof Error ? err.message : 'Unable to save store settings.');
    },
  });

  const handleSave = () => {
    const trimmedUrl = whatsappCommunityUrl.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      notify.error('Community link must start with https:// or http://');
      return;
    }

    saveSettingsMutation.mutate({
      storeName: storeName.trim(),
      tagline: tagline.trim(),
      supportEmail: supportEmail.trim(),
      whatsappCommunityUrl: trimmedUrl,
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          Global Configuration
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
          Store Settings
        </h1>
      </div>

      <div className="max-w-3xl space-y-6 rounded-2xl border border-border bg-card p-6 shadow-soft">
        {settingsQuery.isLoading ? (
          <div className="space-y-4">
            <div className="h-10 animate-pulse rounded-lg bg-accent" />
            <div className="h-10 animate-pulse rounded-lg bg-accent" />
            <div className="h-10 animate-pulse rounded-lg bg-accent" />
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-primary">Brand Name</span>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">Concierge Email</span>
                <input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">Brand Tagline</span>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>
            </div>

            {/* Community Invite Link */}
            <div className="border-t border-border pt-5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-secondary">
                Community &amp; Pre-Launch Access
              </h2>
              <label className="mt-3 block">
                <span className="text-xs font-semibold text-primary">
                  WhatsApp Community Link
                </span>
                <input
                  type="url"
                  value={whatsappCommunityUrl}
                  onChange={(e) => setWhatsappCommunityUrl(e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-secondary focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Visitors who click the &ldquo;Join Community&rdquo; button on the homepage will
                  be directed to this invite link.
                </p>
              </label>
            </div>

            <div className="pt-1">
              <Button onClick={handleSave} disabled={saveSettingsMutation.isPending}>
                {saveSettingsMutation.isPending ? 'Saving...' : 'Save Configuration'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
