'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/context/admin-auth-context';
import { notify } from '@/lib/notify';

interface ApiCategory {
  id: string;
  slug: string;
  name: string;
}

interface ApiProductDetail {
  id: string;
  slug: string;
  name: string;
  inspiredBy: string;
  subtitle?: string | null;
  shortDescription?: string | null;
  story?: string | null;
  gender: 'MEN' | 'WOMEN' | 'UNISEX';
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  isLimitedEdition: boolean;
  isActive: boolean;
  category?: ApiCategory | null;
  images?: Array<{
    id: string;
    url: string;
    cloudinaryPublicId?: string | null;
  }>;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image file.'));
        return;
      }
      const img = new window.Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        try {
          const maxSize = 1000;
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            const scale = Math.min(maxSize / width, maxSize / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(src);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const webp = canvas.toDataURL('image/webp', 0.84);
          resolve(webp.startsWith('data:image/webp') ? webp : src);
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface ProductFormProps {
  mode: 'create' | 'edit';
  productId?: string;
}

export function ProductForm({ mode, productId }: ProductFormProps) {
  const router = useRouter();
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const { admin, refreshSession, logout } = useAdminAuth();

  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formName, setFormName] = useState('');
  const [formInspiredBy, setFormInspiredBy] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formShortDescription, setFormShortDescription] = useState('');
  const [formStory, setFormStory] = useState('');
  const [formCategorySlug, setFormCategorySlug] = useState('');
  const [formGender, setFormGender] = useState<'MEN' | 'WOMEN' | 'UNISEX'>('UNISEX');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formCloudinaryPublicId, setFormCloudinaryPublicId] = useState<string | null>(null);
  const [formInr, setFormInr] = useState('2490');
  const [formAed, setFormAed] = useState('140');
  const [formQar, setFormQar] = useState('145');
  const [formIsBestseller, setFormIsBestseller] = useState(false);
  const [formIsNewArrival, setFormIsNewArrival] = useState(false);
  const [formIsLimitedEdition, setFormIsLimitedEdition] = useState(false);
  const [formIsActive, setFormIsActive] = useState(true);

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

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const catRes = await fetch(`${apiBase}/categories`);
        if (catRes.ok) {
          const catJson = (await catRes.json()) as { data?: ApiCategory[] };
          const cats = catJson.data ?? [];
          if (!cancelled) {
            setCategories(cats);
            if (mode === 'create' && cats[0]?.slug) {
              setFormCategorySlug(cats[0].slug);
            }
          }
        }

        if (mode === 'edit' && productId) {
          const prodRes = await fetch(`${apiBase}/products/${productId}`);
          if (!prodRes.ok) {
            throw new Error(`Product not found (HTTP ${prodRes.status})`);
          }
          const prodJson = (await prodRes.json()) as { data?: ApiProductDetail };
          const prod = prodJson.data;
          if (!prod) throw new Error('Product payload missing.');
          if (!cancelled) {
            setFormName(prod.name);
            setFormInspiredBy(prod.inspiredBy);
            setFormSubtitle(prod.subtitle ?? '');
            setFormShortDescription(prod.shortDescription ?? '');
            setFormStory(prod.story ?? '');
            setFormCategorySlug(prod.category?.slug ?? '');
            setFormGender(prod.gender ?? 'UNISEX');
            setFormImageUrl(prod.images?.[0]?.url ?? '');
            setFormCloudinaryPublicId(prod.images?.[0]?.cloudinaryPublicId ?? null);
            setFormIsBestseller(prod.isBestseller);
            setFormIsNewArrival(prod.isNewArrival);
            setFormIsLimitedEdition(prod.isLimitedEdition);
            setFormIsActive(prod.isActive);
          }
        }
      } catch (err) {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load form data.';
          setLoadError(msg);
          notify.error(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [apiBase, mode, productId]);

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      notify.error('Please choose an image smaller than 10 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      const res = await fetch(`${apiBase}/cms/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: compressedDataUrl,
          folder: 'ezzance/products',
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: { message?: string };
          message?: string;
        } | null;
        throw new Error(
          errBody?.error?.message || errBody?.message || `Upload failed (${res.status})`,
        );
      }

      const payload = (await res.json()) as {
        data?: { imageUrl: string; cloudinaryPublicId: string };
      };
      if (!payload.data?.imageUrl) {
        throw new Error('Cloudinary did not return an image URL.');
      }
      setFormImageUrl(payload.data.imageUrl);
      setFormCloudinaryPublicId(payload.data.cloudinaryPublicId);
      notify.success('Product image uploaded to Cloudinary!');
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Could not upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      notify.error('Please enter a fragrance name.');
      return;
    }

    setSubmitting(true);
    try {
      const isEdit = mode === 'edit' && productId;
      const targetUrl = isEdit ? `${apiBase}/products/${productId}` : `${apiBase}/products`;
      const method = isEdit ? 'PATCH' : 'POST';

      const body = isEdit
        ? {
            name: formName.trim(),
            inspiredBy: formInspiredBy.trim() || `Inspired by ${formName.trim()}`,
            subtitle: formSubtitle.trim() || undefined,
            shortDescription: formShortDescription.trim() || undefined,
            story: formStory.trim() || undefined,
            categorySlug: formCategorySlug || undefined,
            gender: formGender,
            imageUrl: formImageUrl.trim(),
            cloudinaryPublicId: formCloudinaryPublicId,
            isBestseller: formIsBestseller,
            isNewArrival: formIsNewArrival,
            isLimitedEdition: formIsLimitedEdition,
            isActive: formIsActive,
          }
        : {
            slug: `${slugify(formName)}-${Date.now().toString().slice(-4)}`,
            name: formName.trim(),
            inspiredBy: formInspiredBy.trim() || `Inspired by ${formName.trim()}`,
            subtitle: formSubtitle.trim() || undefined,
            categorySlug: formCategorySlug || categories[0]?.slug || 'fresh-citrus',
            gender: formGender,
            imageUrl: formImageUrl.trim() || undefined,
            cloudinaryPublicId: formCloudinaryPublicId ?? undefined,
            shortDescription:
              formShortDescription.trim() ||
              `Luxury inspired fragrance crafted for ${formName.trim()}.`,
            story:
              formStory.trim() ||
              'Macerated in small batches for enduring projection and elegance.',
            basePriceInr50ml: Number(formInr) || 1990,
            basePriceAed50ml: Number(formAed) || 115,
            basePriceQar50ml: Number(formQar) || 120,
            isBestseller: formIsBestseller,
            isNewArrival: formIsNewArrival,
            isLimitedEdition: formIsLimitedEdition,
          };

      const res = await authorizedFetch(targetUrl, {
        method,
        body: JSON.stringify(body),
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
        notify.error(`Failed to save product: ${msg}`);
        return;
      }

      notify.success(isEdit ? 'Product updated in database!' : 'Product created in database!');
      router.push('/products');
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Network error saving product.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />;
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-destructive/40 bg-card p-8 text-center shadow-soft">
        <p className="text-sm font-semibold text-destructive">{loadError}</p>
        <Link href="/products" className="mt-4 inline-block text-xs font-semibold text-primary underline">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Back to Perfume Creations
          </Link>
          <h1 className="mt-2 font-display text-3xl font-semibold text-primary">
            {mode === 'edit' ? `Edit: ${formName || 'Fragrance'}` : 'Add New Fragrance'}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {mode === 'edit'
              ? 'Update fragrance details, Cloudinary image, category, and visibility.'
              : 'Upload product image to Cloudinary and scaffold 30ml, 50ml, and 100ml variants.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Left: Product Image Upload Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-4">
          <h2 className="font-display text-lg font-semibold text-primary">Product Image</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Stored in Cloudinary (ezzance/products) and displayed on Storefront cards.
          </p>

          <div className="mt-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-accent/40">
            {formImageUrl ? (
              <img
                src={formImageUrl}
                alt={formName || 'Product preview'}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
                <ImageIcon className="size-8 text-secondary" />
                <span>No product image uploaded</span>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            <input
              type="text"
              value={formImageUrl}
              onChange={(e) => setFormImageUrl(e.target.value)}
              placeholder="https://res.cloudinary.com/... (or upload below)"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
            />

            <div className="flex gap-2">
              <label className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-accent px-4 text-xs font-semibold text-primary hover:border-secondary">
                <Upload className="size-3.5 text-secondary" />
                {uploadingImage ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  className="hidden"
                  onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                />
              </label>

              {formImageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setFormImageUrl('');
                    setFormCloudinaryPublicId(null);
                  }}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-destructive/40 bg-background px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Product Details Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-8">
          <h2 className="font-display text-lg font-semibold text-primary">Fragrance Details</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-primary">Fragrance Name *</span>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Royal Imperial Oud"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-primary">Inspired By</span>
              <input
                type="text"
                value={formInspiredBy}
                onChange={(e) => setFormInspiredBy(e.target.value)}
                placeholder="e.g. Creed Royal Oud"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-primary">Subtitle</span>
              <input
                type="text"
                value={formSubtitle}
                onChange={(e) => setFormSubtitle(e.target.value)}
                placeholder="e.g. Aged Agarwood & Cedar"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-primary">Category</span>
              <select
                value={formCategorySlug}
                onChange={(e) => setFormCategorySlug(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-primary">Gender</span>
              <select
                value={formGender}
                onChange={(e) =>
                  setFormGender(e.target.value as 'MEN' | 'WOMEN' | 'UNISEX')
                }
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
              >
                <option value="UNISEX">Unisex</option>
                <option value="MEN">Men</option>
                <option value="WOMEN">Women</option>
              </select>
            </label>

            {mode === 'create' && (
              <>
                <label className="block">
                  <span className="text-xs font-semibold text-primary">India 50ml (INR ₹)</span>
                  <input
                    type="number"
                    value={formInr}
                    onChange={(e) => setFormInr(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-primary">UAE 50ml (AED)</span>
                  <input
                    type="number"
                    value={formAed}
                    onChange={(e) => setFormAed(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-primary">Qatar 50ml (QAR)</span>
                  <input
                    type="number"
                    value={formQar}
                    onChange={(e) => setFormQar(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
                  />
                </label>
              </>
            )}

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-primary">Short Description</span>
              <textarea
                rows={3}
                value={formShortDescription}
                onChange={(e) => setFormShortDescription(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold text-primary">Brand Story</span>
              <textarea
                rows={3}
                value={formStory}
                onChange={(e) => setFormStory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-5 pt-2 sm:col-span-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-primary">
                <input
                  type="checkbox"
                  checked={formIsBestseller}
                  onChange={(e) => setFormIsBestseller(e.target.checked)}
                  className="size-4 accent-[#583113]"
                />
                Bestseller
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-primary">
                <input
                  type="checkbox"
                  checked={formIsNewArrival}
                  onChange={(e) => setFormIsNewArrival(e.target.checked)}
                  className="size-4 accent-[#583113]"
                />
                New Arrival
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-primary">
                <input
                  type="checkbox"
                  checked={formIsLimitedEdition}
                  onChange={(e) => setFormIsLimitedEdition(e.target.checked)}
                  className="size-4 accent-[#583113]"
                />
                Limited Batch
              </label>
              {mode === 'edit' && (
                <label className="flex items-center gap-2 text-xs font-semibold text-primary">
                  <input
                    type="checkbox"
                    checked={formIsActive}
                    onChange={(e) => setFormIsActive(e.target.checked)}
                    className="size-4 accent-[#583113]"
                  />
                  Active
                </label>
              )}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-border pt-5">
            <Link
              href="/products"
              className="inline-flex h-10 items-center rounded-lg border border-border bg-background px-4 text-xs font-semibold text-primary hover:bg-accent"
            >
              Cancel
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : mode === 'edit'
                  ? 'Save Changes'
                  : 'Create & Publish Fragrance'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
