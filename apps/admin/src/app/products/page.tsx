'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/context/admin-auth-context';
import { notify } from '@/lib/notify';

interface ApiCategory {
  id: string;
  slug: string;
  name: string;
}

interface ApiProductVariant {
  id: string;
  sku: string;
  sizeLabel: string;
  concentration: string;
  inventory?: { stockOnHand?: number } | null;
  countryPrices?: Array<{
    currencyCode: string;
    amount: string | number;
    country?: { code: string } | null;
  }>;
}

interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  inspiredBy: string;
  gender: 'MEN' | 'WOMEN' | 'UNISEX';
  isLimitedEdition: boolean;
  isActive: boolean;
  category?: ApiCategory | null;
  images?: Array<{ id: string; url: string }>;
  variants: ApiProductVariant[];
}

export default function AdminProductsPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const { admin, refreshSession, logout } = useAdminAuth();

  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const authorizedFetch = useCallback(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      const makeHeaders = (token?: string) => {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(init.headers as Record<string, string> | undefined),
        };
        if (token) headers.Authorization = `Bearer ${token}`;
        return headers;
      };

      let res = await fetch(url, {
        ...init,
        credentials: 'include',
        headers: makeHeaders(admin?.accessToken),
      });

      if (res.status === 401) {
        const freshToken = await refreshSession();
        if (freshToken) {
          res = await fetch(url, {
            ...init,
            credentials: 'include',
            headers: makeHeaders(freshToken),
          });
        }
      }
      return res;
    },
    [admin?.accessToken, refreshSession],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch(`${apiBase}/products`),
        fetch(`${apiBase}/categories`),
      ]);
      if (!prodRes.ok) {
        throw new Error(`Products API returned HTTP ${prodRes.status}`);
      }
      const prodJson = (await prodRes.json()) as { data?: ApiProduct[] };
      setProducts(prodJson.data ?? []);

      if (catRes.ok) {
        const catJson = (await catRes.json()) as { data?: ApiCategory[] };
        setCategories(catJson.data ?? []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load products from API.';
      setLoadError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleArchive = async (product: ApiProduct) => {
    try {
      const res = await authorizedFetch(`${apiBase}/products/${product.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: { message?: string };
          message?: string;
        } | null;
        const msg = errBody?.error?.message || errBody?.message || `HTTP ${res.status}`;
        if (res.status === 401) {
          notify.error('Your admin session has expired. Please sign in again.');
          logout();
          return;
        }
        notify.error(`Failed to archive product: ${msg}`);
        return;
      }
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      notify.info(`${product.name} archived.`);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Network error archiving product.');
    }
  };

  const filtered = products.filter((p) => {
    if (categoryFilter !== 'All' && p.category?.name !== categoryFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.inspiredBy.toLowerCase().includes(q) ||
        (p.category?.name ?? '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getPriceForCurrency = (variant: ApiProductVariant | undefined, code: string) => {
    const match = variant?.countryPrices?.find(
      (cp) => cp.currencyCode === code || cp.country?.code === code,
    );
    return match ? Number(match.amount) : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Catalogue Management
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
            Perfume Creations
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Manage fragrances, Cloudinary images, categories, and 30ml / 50ml / 100ml variants.
          </p>
        </div>

        <Link
          href="/products/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-secondary"
        >
          <Plus className="size-4" />
          Add Fragrance
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...categories.map((c) => c.name)].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                categoryFilter === cat
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-background text-muted-foreground hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by perfume name..."
            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs text-foreground focus:border-secondary focus:outline-none"
          />
        </div>
      </div>

      {/* Products Data Table */}
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      ) : loadError ? (
        <div className="rounded-2xl border border-destructive/40 bg-card p-8 text-center shadow-soft">
          <p className="text-sm font-semibold text-destructive">{loadError}</p>
          <Button className="mt-4" onClick={() => void loadData()}>
            Retry Loading Products
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card p-6 shadow-soft">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <th className="pb-3 pr-4">Fragrance</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Variants &amp; SKUs</th>
                <th className="pb-3 pr-4">50ml Price (IN / AE / QA)</th>
                <th className="pb-3 pr-4">Total Stock</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((p) => {
                const v50 = p.variants[1] ?? p.variants[0];
                const totalStock = p.variants.reduce(
                  (s, v) => s + (v.inventory?.stockOnHand ?? 0),
                  0,
                );
                const inr = getPriceForCurrency(v50, 'INR');
                const aed = getPriceForCurrency(v50, 'AED');
                const qar = getPriceForCurrency(v50, 'QAR');
                const imgUrl = p.images?.[0]?.url;

                return (
                  <tr key={p.id} className="hover:bg-accent/35">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-accent/40">
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="size-4 text-secondary" />
                          )}
                        </div>
                        <div>
                          <p className="font-display text-sm font-semibold text-primary">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground">{p.inspiredBy}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4 font-medium text-foreground">
                      {p.category?.name ?? '—'}
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        {p.variants.map((v) => (
                          <span
                            key={v.sku}
                            className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold text-primary"
                          >
                            {v.sizeLabel} ({v.sku})
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 pr-4 font-semibold text-primary">
                      ₹{inr.toLocaleString()} &bull; AED {aed} &bull; QAR {qar}
                    </td>
                    <td className="py-4 pr-4 font-bold text-primary">{totalStock} units</td>
                    <td className="py-4 pr-4">
                      <span className="rounded-md bg-accent px-2.5 py-1 text-[11px] font-bold text-primary">
                        {p.isLimitedEdition ? 'Limited Batch' : p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/products/${p.id}`}
                          aria-label={`Edit ${p.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-primary hover:border-secondary hover:bg-accent"
                        >
                          <Pencil className="size-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleArchive(p)}
                          aria-label={`Archive ${p.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:border-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
