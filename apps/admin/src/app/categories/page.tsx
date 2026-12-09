'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminAuth } from '@/context/admin-auth-context';
import { notify } from '@/lib/notify';

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline?: string;
  description?: string;
  notesPreview?: string[];
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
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
          const maxSize = 900;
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
          const webp = canvas.toDataURL('image/webp', 0.82);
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

export default function AdminCategoriesPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const { admin, refreshSession, logout } = useAdminAuth();

  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formShortName, setFormShortName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formTagline, setFormTagline] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formSortOrder, setFormSortOrder] = useState(1);
  const [formIsActive, setFormIsActive] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);

  const authorizedFetch = useCallback(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      const makeHeaders = (token?: string) => {
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(init.headers as Record<string, string> | undefined),
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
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

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`${apiBase}/categories`);
      if (!res.ok) {
        throw new Error(`API returned HTTP ${res.status}`);
      }
      const payload = (await res.json()) as { data?: CategoryRow[] };
      setCategories(payload.data ?? []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load categories from API.';
      setLoadError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingId(null);
    setFormName('');
    setFormShortName('');
    setFormSlug('');
    setFormTagline('');
    setFormDescription('');
    setFormImageUrl('');
    setFormSortOrder(categories.length + 1);
    setFormIsActive(true);
  };

  const openEditModal = (cat: CategoryRow) => {
    setModalMode('edit');
    setEditingId(cat.id);
    setFormName(cat.name);
    setFormShortName(cat.shortName || cat.name);
    setFormSlug(cat.slug);
    setFormTagline(cat.tagline ?? '');
    setFormDescription(cat.description ?? '');
    setFormImageUrl(cat.imageUrl ?? '');
    setFormSortOrder(cat.sortOrder ?? 1);
    setFormIsActive(cat.isActive ?? true);
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingId(null);
  };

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
          folder: 'ezzance/categories',
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: { message?: string };
          message?: string;
        } | null;
        throw new Error(errBody?.error?.message || errBody?.message || `Upload failed (${res.status})`);
      }

      const payload = (await res.json()) as {
        data?: { imageUrl: string; cloudinaryPublicId: string };
      };
      if (!payload.data?.imageUrl) {
        throw new Error('Cloudinary did not return an image URL.');
      }
      setFormImageUrl(payload.data.imageUrl);
      notify.success('Category image uploaded to Cloudinary!');
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Could not upload image to Cloudinary.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formName.trim();
    const cleanSlug = slugify(formSlug || cleanName);
    const cleanShortName = formShortName.trim() || cleanName;

    if (!cleanName || !cleanSlug) {
      notify.error('Please enter a category name and slug.');
      return;
    }

    setSubmitting(true);
    try {
      const isEdit = modalMode === 'edit' && editingId;
      const targetUrl = isEdit ? `${apiBase}/categories/${editingId}` : `${apiBase}/categories`;
      const method = isEdit ? 'PATCH' : 'POST';

      const body = isEdit
        ? {
            name: cleanName,
            shortName: cleanShortName,
            tagline: formTagline.trim() || undefined,
            description: formDescription.trim() || undefined,
            imageUrl: formImageUrl.trim(),
            isActive: formIsActive,
            sortOrder: Number(formSortOrder) || 1,
          }
        : {
            slug: cleanSlug,
            name: cleanName,
            shortName: cleanShortName,
            tagline: formTagline.trim() || undefined,
            description: formDescription.trim() || undefined,
            imageUrl: formImageUrl.trim() || undefined,
            isActive: formIsActive,
            sortOrder: Number(formSortOrder) || 1,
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
        notify.error(`Failed to save category in database: ${msg}`);
        return;
      }

      notify.success(isEdit ? 'Category updated in database!' : 'Category created in database!');
      closeModal();
      await loadCategories();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Network error: could not reach backend API.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (cat: CategoryRow) => {
    const nextActive = !cat.isActive;
    try {
      const res = await authorizedFetch(`${apiBase}/categories/${cat.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: nextActive }),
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
        notify.error(`Failed to update category status: ${msg}`);
        return;
      }

      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, isActive: nextActive } : c)),
      );
      notify.success(nextActive ? 'Category shown on storefront.' : 'Category hidden.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Network error: could not update category.',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    try {
      const res = await authorizedFetch(`${apiBase}/categories/${target.id}`, {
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
        notify.error(`Failed to delete category: ${msg}`);
        return;
      }

      setCategories((prev) => prev.filter((c) => c.id !== target.id));
      notify.success(`Category "${target.name}" removed from database.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Network error: could not delete category.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Storefront &amp; Catalog Taxonomy
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
            Categories &amp; Showcase Images
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload category images to Cloudinary and save categories directly to the database.
          </p>
        </div>

        <Button onClick={openCreateModal}>
          <Plus className="size-4" />
          Add New Category
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-destructive/40 bg-card p-8 text-center shadow-soft">
          <p className="text-sm font-semibold text-destructive">{loadError}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Ensure the backend API is running on {apiBase}.
          </p>
          <Button className="mt-4" onClick={() => void loadCategories()}>
            Retry Loading Categories
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-accent/40">
                  {c.imageUrl ? (
                    <img
                      src={c.imageUrl}
                      alt={c.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-xs text-muted-foreground">
                      <ImageIcon className="size-6 text-secondary" />
                      <span>No category image uploaded</span>
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-md bg-background/90 px-2 py-0.5 text-[11px] font-bold text-primary shadow-2xs">
                    #{c.sortOrder} &bull; /{c.slug}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-semibold text-primary">{c.name}</h2>
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(c)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      c.isActive
                        ? 'bg-accent text-primary'
                        : 'border border-border bg-background text-muted-foreground'
                    }`}
                  >
                    <CheckCircle2 className="size-3 text-secondary" />
                    {c.isActive ? 'Active' : 'Hidden'}
                  </button>
                </div>

                {c.tagline && (
                  <p className="mt-1 text-xs font-medium text-secondary">{c.tagline}</p>
                )}
                {c.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {c.description}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3.5">
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {c.imageUrl ? 'Cloudinary Image Ready' : 'Using Fallback Visual'}
                </span>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="default" onClick={() => openEditModal(c)}>
                    <Pencil className="size-3.5" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteTarget(c)}
                    className="text-destructive hover:border-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Category Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">
                  {modalMode === 'edit' ? 'Edit Category' : 'Add New Category'}
                </p>
                <h2 className="font-display text-2xl font-semibold text-primary">
                  {modalMode === 'edit' ? formName || 'Update Category' : 'Create Category'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-primary"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Category Image Preview + Upload */}
            <div className="mt-4 rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-primary">
                  Category Image (Cloudinary)
                </span>
                {formImageUrl && (
                  <button
                    type="button"
                    onClick={() => setFormImageUrl('')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-primary"
                  >
                    <RotateCcw className="size-3" />
                    Clear Image
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
                <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card">
                  {formImageUrl ? (
                    <img
                      src={formImageUrl}
                      alt={formName || 'Category preview'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="size-7 text-secondary" />
                  )}
                </div>

                <div className="w-full space-y-2">
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/... (or upload below)"
                    className="h-10 w-full rounded-lg border border-border bg-card px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                  />
                  <label className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-accent px-4 text-xs font-semibold text-primary hover:border-secondary sm:w-auto">
                    <Upload className="size-3.5 text-secondary" />
                    {uploadingImage ? 'Uploading to Cloudinary...' : 'Upload Category Image'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      className="hidden"
                      onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-primary">Category Name *</span>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormName(val);
                    if (modalMode === 'create') {
                      setFormSlug(slugify(val));
                      if (!formShortName) setFormShortName(val);
                    }
                  }}
                  placeholder="e.g. Perfumes, Musk Oil, Body Mist"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">URL Slug *</span>
                <input
                  type="text"
                  required
                  value={formSlug}
                  onChange={(e) => setFormSlug(slugify(e.target.value))}
                  disabled={modalMode === 'edit'}
                  placeholder="e.g. perfumes"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none disabled:opacity-60"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">Short Label</span>
                <input
                  type="text"
                  value={formShortName}
                  onChange={(e) => setFormShortName(e.target.value)}
                  placeholder="e.g. Oil, Bukhoor"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">Display Order</span>
                <input
                  type="number"
                  min={1}
                  value={formSortOrder}
                  onChange={(e) => setFormSortOrder(Number(e.target.value) || 1)}
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">Tagline (Optional)</span>
                <input
                  type="text"
                  value={formTagline}
                  onChange={(e) => setFormTagline(e.target.value)}
                  placeholder="Artisanal Eau de Parfum & Extrait"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">Description (Optional)</span>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background p-2.5 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="flex items-center gap-2.5 text-xs font-semibold text-primary sm:col-span-2">
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="size-4 accent-[#583113]"
                />
                Show this category on Storefront Homepage
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : modalMode === 'edit'
                    ? 'Update Category'
                    : 'Create Category'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated">
            <h3 className="font-display text-xl font-semibold text-primary">
              Remove Category?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Are you sure you want to remove <strong>{deleteTarget.name}</strong>?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={() => void handleConfirmDelete()}>
                Remove Category
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
