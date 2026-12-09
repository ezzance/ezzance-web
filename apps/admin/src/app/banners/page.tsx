'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Image as ImageIcon,
  Monitor,
  Pencil,
  Plus,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';

export interface HeroBannerRow {
  id: string;
  slot: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  cloudinaryPublicId?: string | null;
  mobileImageUrl?: string | null;
  mobileCloudinaryPublicId?: string | null;
  isActive: boolean;
  sortOrder: number;
}

const BANNERS_STORAGE_KEY = 'ezzance_hero_banners_v1';

const FALLBACK_BANNERS: HeroBannerRow[] = [
  {
    id: 'local-1',
    slot: 'HERO_SLIDE_1',
    eyebrow: 'INSPIRED FRAGRANCES',
    title: 'Sculpting Scents Inspired by Icons',
    subtitle:
      'A curated collection of high-quality inspired fragrances, crafted for every mood, occasion and personality.',
    ctaLabel: 'Shop Collection',
    ctaHref: '/shop',
    imageUrl: '',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'local-2',
    slot: 'HERO_SLIDE_2',
    eyebrow: 'PRIVATE OUD ATELIER',
    title: 'Rare Agarwood & Golden Amber Elixirs',
    subtitle:
      'Deep, resinous Middle Eastern oud blended with royal saffron, warm cardamom and Madagascar vanilla for 14+ hour projection.',
    ctaLabel: 'Explore Oud Collection',
    ctaHref: '/collections/oud',
    imageUrl: '',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'local-3',
    slot: 'HERO_SLIDE_3',
    eyebrow: 'LIMITED BATCH RESERVE',
    title: 'Hand-Poured Extrait Concentrations',
    subtitle:
      'Formulated with 30% French parfum oil concentration and aged in small batches for extraordinary sillage.',
    ctaLabel: 'Explore Limited Edition',
    ctaHref: '/shop?filter=limited',
    imageUrl: '',
    isActive: true,
    sortOrder: 3,
  },
];

/**
 * Compresses an uploaded image file onto an offscreen canvas (max 1600px width, WebP quality 0.78)
 * so the base64 payload stays small (~35-65KB) and saves rapidlyeven on default 100kb body parsers.
 */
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
          const maxWidth = 1440;
          const maxHeight = 810;
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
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
          // Compress to ~45-70KB WebP so it fits under any server payload limit
          let compressed = canvas.toDataURL('image/webp', 0.72);
          if (compressed.length > 90_000) {
            compressed = canvas.toDataURL('image/jpeg', 0.62);
          }
          resolve(compressed);
        } catch {
          resolve(src);
        }
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminBannersPage() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const [banners, setBanners] = useState<HeroBannerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formSlot, setFormSlot] = useState('HERO_SLIDE_1');
  const [formEyebrow, setFormEyebrow] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formCtaLabel, setFormCtaLabel] = useState('Shop Collection');
  const [formCtaHref, setFormCtaHref] = useState('/shop');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formCloudinaryPublicId, setFormCloudinaryPublicId] = useState<string | null>(null);
  const [formMobileImageUrl, setFormMobileImageUrl] = useState('');
  const [formMobileCloudinaryPublicId, setFormMobileCloudinaryPublicId] = useState<
    string | null
  >(null);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formSortOrder, setFormSortOrder] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<HeroBannerRow | null>(null);

  const loadBannersFromApi = async () => {
    try {
      const res = await fetch(`${apiBase}/cms/banners`);
      if (!res.ok) {
        throw new Error(`API returned HTTP ${res.status}`);
      }
      const payload = (await res.json()) as { data?: HeroBannerRow[] };
      setBanners(payload.data ?? []);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : `Could not load banners from ${apiBase}.`,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBannersFromApi();
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreateModal = () => {
    const nextNum = banners.length + 1;
    setModalMode('create');
    setEditingId(null);
    setPreviewDevice('desktop');
    setFormSlot(`HERO_SLIDE_${nextNum}`);
    setFormEyebrow('SIGNATURE ATELIER');
    setFormTitle('');
    setFormSubtitle('');
    setFormCtaLabel('Shop Collection');
    setFormCtaHref('/shop');
    setFormImageUrl('');
    setFormCloudinaryPublicId(null);
    setFormMobileImageUrl('');
    setFormMobileCloudinaryPublicId(null);
    setFormIsActive(true);
    setFormSortOrder(nextNum);
  };

  const openEditModal = (banner: HeroBannerRow) => {
    setModalMode('edit');
    setEditingId(banner.id);
    setPreviewDevice('desktop');
    setFormSlot(banner.slot);
    setFormEyebrow(banner.eyebrow);
    setFormTitle(banner.title);
    setFormSubtitle(banner.subtitle);
    setFormCtaLabel(banner.ctaLabel);
    setFormCtaHref(banner.ctaHref);
    setFormImageUrl(banner.imageUrl);
    setFormCloudinaryPublicId(banner.cloudinaryPublicId ?? null);
    setFormMobileImageUrl(banner.mobileImageUrl ?? '');
    setFormMobileCloudinaryPublicId(banner.mobileCloudinaryPublicId ?? null);
    setFormIsActive(banner.isActive);
    setFormSortOrder(banner.sortOrder);
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingId(null);
  };

  const handleFileUpload = async (
    file: File | undefined,
    target: 'desktop' | 'mobile',
  ) => {
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      notify.error('Please choose an image smaller than 12 MB.');
      return;
    }

    if (target === 'desktop') {
      setUploadingDesktop(true);
      setPreviewDevice('desktop');
    } else {
      setUploadingMobile(true);
      setPreviewDevice('mobile');
    }

    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      const folder =
        target === 'desktop' ? 'ezzance/banners/desktop' : 'ezzance/banners/mobile';

      const res = await fetch(`${apiBase}/cms/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          file: compressedDataUrl,
          folder,
        }),
      });

      if (res.ok) {
        const payload = (await res.json()) as {
          data?: { imageUrl: string; cloudinaryPublicId: string };
        };
        if (payload.data?.imageUrl) {
          if (target === 'desktop') {
            setFormImageUrl(payload.data.imageUrl);
            setFormCloudinaryPublicId(payload.data.cloudinaryPublicId);
          } else {
            setFormMobileImageUrl(payload.data.imageUrl);
            setFormMobileCloudinaryPublicId(payload.data.cloudinaryPublicId);
          }
          notify.success(
            `${target === 'desktop' ? 'Desktop' : 'Mobile'} banner uploaded to Cloudinary!`,
          );
          return;
        }
      }

      // Fallback if upload endpoint is restarting: set dataUrl and let POST/PATCH /cms/banners upload to Cloudinary
      if (target === 'desktop') {
        setFormImageUrl(compressedDataUrl);
      } else {
        setFormMobileImageUrl(compressedDataUrl);
      }
      notify.info('Image loaded into preview (will upload to Cloudinary on save).');
    } catch {
      notify.error('Could not upload the selected image file.');
    } finally {
      if (target === 'desktop') {
        setUploadingDesktop(false);
      } else {
        setUploadingMobile(false);
      }
    }
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formImageUrl.trim()) {
      notify.error('Please upload or enter a Desktop Hero Banner Image.');
      return;
    }

    setSubmitting(true);
    const resolvedTitle = formTitle.trim() || formSlot.trim() || `Hero Slide ${formSortOrder}`;
    const bodyPayload = {
      slot: formSlot.trim(),
      eyebrow: formEyebrow.trim(),
      title: resolvedTitle,
      subtitle: formSubtitle.trim(),
      ctaLabel: formCtaLabel.trim() || 'Shop Collection',
      ctaHref: formCtaHref.trim() || '/shop',
      imageUrl: formImageUrl.trim(),
      ...(formCloudinaryPublicId ? { cloudinaryPublicId: formCloudinaryPublicId } : {}),
      mobileImageUrl: formMobileImageUrl.trim(),
      ...(formMobileCloudinaryPublicId
        ? { mobileCloudinaryPublicId: formMobileCloudinaryPublicId }
        : {}),
      isActive: formIsActive,
      sortOrder: Number(formSortOrder) || 1,
    };

    // Persist to NestJS API + Neon DB only (no local browser saving)
    try {
      const isEdit = modalMode === 'edit' && editingId;
      const targetUrl = isEdit
        ? `${apiBase}/cms/banners/${editingId}`
        : `${apiBase}/cms/banners`;
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(targetUrl, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as {
          error?: { message?: string };
          message?: string;
        } | null;
        const msg =
          errBody?.error?.message ||
          errBody?.message ||
          `Server returned HTTP ${res.status}`;
        notify.error(`Failed to save hero slide in database: ${msg}`);
        return;
      }

      notify.success('Hero slide saved to Neon DB and published to Storefront!');
      closeModal();
      await loadBannersFromApi();
    } catch (err) {
      notify.error(
        `Could not reach backend API at ${apiBase} (${err instanceof Error ? err.message : 'network error'}).`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActiveQuick = async (banner: HeroBannerRow) => {
    const nextActive = !banner.isActive;
    try {
      const res = await fetch(`${apiBase}/cms/banners/${banner.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      if (!res.ok) {
        notify.error(`Failed to update slide status (HTTP ${res.status}).`);
        return;
      }
      setBanners((prev) =>
        prev.map((b) => (b.id === banner.id ? { ...b, isActive: nextActive } : b)),
      );
      notify.success(
        `${banner.slot} is now ${nextActive ? 'Active' : 'Hidden'} on Storefront.`,
      );
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Network error updating banner status.',
      );
    }
  };

  const confirmDeleteBanner = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      const res = await fetch(`${apiBase}/cms/banners/${target.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        notify.error(`Failed to delete ${target.slot} (HTTP ${res.status}).`);
        return;
      }
      setBanners((prev) => prev.filter((b) => b.id !== target.id));
      notify.info(`${target.slot} deleted from database.`);
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Network error deleting banner.',
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
            Storefront Full-Bleed Hero Manager
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-primary">
            Homepage Hero Background &amp; Slides
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Click <strong>Edit Slide</strong> on any banner below to change its
            full-bleed background image, headline, description, or CTA button, or click{' '}
            <strong>Add New Hero Slide</strong>.
          </p>
        </div>

        <Button onClick={openCreateModal}>
          <Plus className="size-4" />
          Add New Hero Slide
        </Button>
      </div>

      {loading && (
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-card p-6" />
      )}

      {/* Hero Banner Cards List */}
      <div className="space-y-5">
        {banners.map((banner, idx) => (
          <article
            key={banner.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:border-secondary/60 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-md bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                  Slide 0{idx + 1} • {banner.slot}
                </span>

                <button
                  type="button"
                  onClick={() => void handleToggleActiveQuick(banner)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    banner.isActive
                      ? 'bg-accent text-primary'
                      : 'border border-border bg-background text-muted-foreground'
                  }`}
                >
                  <CheckCircle2 className="size-3.5 text-secondary" />
                  {banner.isActive ? 'Active on Storefront' : 'Hidden'}
                </button>

                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground">
                  <Monitor className="size-3.5 text-secondary" />
                  Desktop:{' '}
                  <strong className="text-primary">
                    {banner.imageUrl ? 'Cloudinary Image' : 'Default Art'}
                  </strong>
                </span>

                <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground">
                  <Smartphone className="size-3.5 text-secondary" />
                  Mobile:{' '}
                  <strong className="text-primary">
                    {banner.mobileImageUrl
                      ? 'Custom Mobile Image'
                      : banner.imageUrl
                        ? 'Uses Desktop Image'
                        : 'Default Art'}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => openEditModal(banner)}
                >
                  <Pencil className="size-3.5" />
                  Edit Slide
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDeleteTarget(banner)}
                  className="text-destructive hover:border-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                  Delete
                </Button>
              </div>
            </div>

            <div className="mt-5 grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-[#0D0906] shadow-2xs">
                  {banner.imageUrl ? (
                    <img
                      src={banner.imageUrl}
                      alt={banner.title || banner.slot}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-center text-xs text-[#C8B9A8]">
                      <ImageIcon className="size-6 text-[#D8AD66]" />
                      <span>No banner image uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 lg:col-span-7">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                    {banner.slot}
                  </span>
                  <h2 className="mt-0.5 font-display text-xl font-semibold text-primary">
                    Full-Width Clickable Banner
                  </h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Redirects to: <strong className="text-primary">{banner.ctaHref || '/shop'}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                  <span className="rounded-lg border border-border bg-background px-3 py-1.5 font-semibold text-primary">
                    CTA Button: {banner.ctaLabel} → <code>{banner.ctaHref}</code>
                  </span>
                  <span className="rounded-lg border border-border bg-background px-3 py-1.5 text-muted-foreground">
                    Display Order: #{banner.sortOrder}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditModal(banner)}
                    className="inline-flex items-center gap-1 font-semibold text-secondary underline-offset-4 hover:text-primary hover:underline"
                  >
                    <Pencil className="size-3" /> Change Hero Background Image or Text →
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalMode !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => void handleSaveForm(e)}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-elevated sm:p-7"
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">
                  {modalMode === 'edit' ? 'Edit Hero Slide' : 'Create Hero Slide'}
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-semibold text-primary">
                  {modalMode === 'edit'
                    ? `Editing ${formSlot}`
                    : 'Add New Homepage Hero Slide'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-primary hover:bg-accent"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-primary">Live Hero Preview:</span>
                  <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        previewDevice === 'desktop'
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <Monitor className="size-3" />
                      Desktop (16:9)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        previewDevice === 'mobile'
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <Smartphone className="size-3" />
                      Mobile (9:16)
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormImageUrl('/hero-banner-ref.jpg')}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-accent px-2.5 py-1 text-[11px] font-semibold text-primary hover:border-secondary"
                  >
                    <ImageIcon className="size-3 text-secondary" />
                    Use Reference Photo
                  </button>
                  {(formImageUrl || formMobileImageUrl) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (previewDevice === 'mobile' && formMobileImageUrl) {
                          setFormMobileImageUrl('');
                          setFormMobileCloudinaryPublicId(null);
                        } else {
                          setFormImageUrl('');
                          setFormCloudinaryPublicId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:text-primary"
                    >
                      <RotateCcw className="size-3" />
                      Clear {previewDevice === 'mobile' ? 'Mobile' : 'Desktop'} Image
                    </button>
                  )}
                </div>
              </div>

              {previewDevice === 'desktop' ? (
                <div className="relative mt-2 flex aspect-[1440/520] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-[#0D0906] shadow-2xs">
                  {formImageUrl ? (
                    <img
                      src={formImageUrl}
                      alt="Desktop banner preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-xs text-[#C8B9A8]">
                      <ImageIcon className="size-7 text-[#D8AD66]" />
                      <span>Upload a Desktop Banner Image to preview</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-2 flex justify-center rounded-xl border border-border bg-background/60 p-4">
                  <div className="relative flex aspect-[1440/520] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-primary/30 bg-[#0D0906] shadow-card">
                    {formMobileImageUrl || formImageUrl ? (
                      <>
                        <img
                          src={formMobileImageUrl || formImageUrl}
                          alt="Mobile banner preview"
                          className="h-auto w-full object-contain"
                        />
                        <span className="absolute bottom-2 left-2 rounded bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-[#D8B377]">
                          {formMobileImageUrl ? 'Custom Mobile Image' : 'Using Desktop Image'}
                        </span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-2 px-4 text-center text-xs text-[#C8B9A8]">
                        <Smartphone className="size-6 text-[#D8AD66]" />
                        <span>No image uploaded yet</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {/* 1. DESKTOP HERO BANNER UPLOAD */}
              <div className="rounded-xl border border-border bg-background/50 p-3.5 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <Monitor className="size-3.5 text-secondary" />
                    1. Desktop Hero Banner Image (Wide ~2.8:1 — Desktop &amp; Laptop)
                  </span>
                  <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-primary">
                    Recommended: 1440 × 520 px (or 1920 × 690 px HD)
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Storefront desktop hero renders at full width × 520 px height. Keep key visuals centered horizontally.
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/... (or upload desktop image)"
                    className="h-10 flex-1 rounded-lg border border-border bg-card px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-accent px-4 text-xs font-semibold text-primary hover:border-secondary">
                    <Upload className="size-3.5 text-secondary" />
                    {uploadingDesktop
                      ? 'Uploading Desktop...'
                      : 'Upload Desktop Image'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingDesktop}
                      className="hidden"
                      onChange={(e) =>
                        void handleFileUpload(e.target.files?.[0], 'desktop')
                      }
                    />
                  </label>
                  {formImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormImageUrl('');
                        setFormCloudinaryPublicId(null);
                      }}
                      title="Delete desktop image"
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-destructive/40 bg-background px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {/* 2. MOBILE HERO BANNER UPLOAD */}
              <div className="rounded-xl border border-border bg-background/50 p-3.5 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <Smartphone className="size-3.5 text-secondary" />
                    2. Mobile Hero Banner Image (Optional)
                  </span>
                  <span className="rounded-md bg-accent px-2 py-0.5 text-[11px] font-semibold text-primary">
                    Recommended: 1200 × 600 px (2:1) or 1080 × 540 px
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Optional — if left empty, the Desktop banner scales proportionally on mobile without portrait cropping.
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={formMobileImageUrl}
                    onChange={(e) => setFormMobileImageUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/... (optional mobile banner)"
                    className="h-10 flex-1 rounded-lg border border-border bg-card px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-accent px-4 text-xs font-semibold text-primary hover:border-secondary">
                    <Upload className="size-3.5 text-secondary" />
                    {uploadingMobile
                      ? 'Uploading Mobile...'
                      : 'Upload Mobile Image'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingMobile}
                      className="hidden"
                      onChange={(e) =>
                        void handleFileUpload(e.target.files?.[0], 'mobile')
                      }
                    />
                  </label>
                  {formMobileImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormMobileImageUrl('');
                        setFormMobileCloudinaryPublicId(null);
                      }}
                      title="Delete mobile image"
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-destructive/40 bg-background px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-primary">
                  Redirect URL on Banner Click *
                </span>
                <input
                  type="text"
                  required
                  value={formCtaHref}
                  onChange={(e) => setFormCtaHref(e.target.value)}
                  placeholder="/shop or /collections/oud or /shop?category=perfumes"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">Slide Slot Code</span>
                <input
                  type="text"
                  required
                  value={formSlot}
                  onChange={(e) => setFormSlot(e.target.value)}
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

              <label className="flex items-center gap-2.5 pt-5 text-xs font-semibold text-primary">
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="size-4 accent-[#583113]"
                />
                Show this slide on Storefront Homepage
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-border pt-4">
              <Button variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? 'Saving...'
                  : modalMode === 'edit'
                    ? 'Update & Publish Changes'
                    : 'Create & Publish Slide'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated">
            <h3 className="font-display text-xl font-semibold text-primary">
              Delete {deleteTarget.slot}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Are you sure you want to delete{' '}
              <strong className="text-primary">&ldquo;{deleteTarget.title}&rdquo;</strong>
              ? This action will remove the slide from the Storefront homepage.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => void confirmDeleteBanner()}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
