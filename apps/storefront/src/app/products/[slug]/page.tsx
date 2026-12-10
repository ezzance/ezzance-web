'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import {
  mapApiProductToPerfumeProduct,
  type ApiProductPayload,
  type PerfumeProduct,
  type VariantSize,
} from '@/lib/store-data';
import { useStore } from '@/context/store-context';
import { notify } from '@/lib/notify';
import { PerfumeBottleVisual } from '@/components/perfume-bottle-visual';
import { ProductCard } from '@/components/product-card';
import { cn } from '@/lib/utils';

interface ProductReviewItem {
  id: string;
  authorName: string;
  rating: number;
  title?: string | null;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: Record<number, number>;
}

type ReviewSort = 'recent' | 'highest' | 'lowest';

function StarRow({
  rating,
  size = 'sm',
}: {
  rating: number;
  size?: 'xs' | 'sm' | 'md';
}) {
  const iconClass =
    size === 'xs' ? 'size-3' : size === 'md' ? 'size-4.5' : 'size-3.5';
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            iconClass,
            n <= rounded
              ? 'fill-secondary text-secondary'
              : 'fill-transparent text-border',
          )}
        />
      ))}
    </span>
  );
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    products,
    addToCart,
    getVariantPrice,
    isWishlisted,
    toggleWishlist,
    formatPrice,
  } = useStore();

  const cachedProduct = products.find(
    (p) => p.slug === params.slug || p.id === params.slug,
  );
  const [product, setProduct] = useState<PerfumeProduct | null>(cachedProduct ?? null);
  const [loading, setLoading] = useState(!cachedProduct);
  const [selectedSize, setSelectedSize] = useState<VariantSize>('50ml');
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Minimal expandable description & details
  const [descExpanded, setDescExpanded] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ProductReviewItem[]>([]);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary>({
    averageRating: 0,
    totalReviews: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewSort, setReviewSort] = useState<ReviewSort>('recent');
  const [reviewFormOpen, setReviewFormOpen] = useState(false);

  // New review form inputs
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerEmail, setReviewerEmail] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const fetchReviews = useCallback(
    async (slug: string) => {
      setReviewsLoading(true);
      try {
        const res = await fetch(`${apiBase}/products/${encodeURIComponent(slug)}/reviews`);
        if (!res.ok) return;
        const payload = (await res.json()) as {
          data?: { summary: ReviewSummary; reviews: ProductReviewItem[] };
        };
        if (payload.data) {
          setReviewSummary(payload.data.summary);
          setReviews(payload.data.reviews);
        }
      } catch {
        // Ignore network errors
      } finally {
        setReviewsLoading(false);
      }
    },
    [apiBase],
  );

  useEffect(() => {
    const slug = params.slug;
    if (!slug) return;
    let cancelled = false;

    setLoading((prev) => (product?.slug === slug ? prev : true));
    setSelectedImageIdx(0);
    setQuantity(1);
    setDescExpanded(false);
    setDetailsOpen(false);
    setReviewFormOpen(false);

    void fetch(`${apiBase}/products/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { data?: ApiProductPayload } | null) => {
        if (cancelled) return;
        if (payload?.data) {
          const mapped = mapApiProductToPerfumeProduct(payload.data);
          setProduct(mapped);
          const defaultVariant = mapped.variants[1] ?? mapped.variants[0];
          if (defaultVariant) setSelectedSize(defaultVariant.size);
        } else {
          setProduct(null);
        }
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    void fetchReviews(slug);

    return () => {
      cancelled = true;
    };
  }, [params.slug, apiBase, fetchReviews]);

  const sortedReviews = useMemo(() => {
    const list = [...reviews];
    if (reviewSort === 'highest') {
      return list.sort((a, b) => b.rating - a.rating);
    }
    if (reviewSort === 'lowest') {
      return list.sort((a, b) => a.rating - b.rating);
    }
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [reviews, reviewSort]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (reviewerName.trim().length < 2) {
      notify.error('Please enter your name.');
      return;
    }
    if (reviewComment.trim().length < 3) {
      notify.error('Please write a short review.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(
        `${apiBase}/products/${encodeURIComponent(product.slug)}/reviews`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            authorName: reviewerName.trim(),
            ...(reviewerEmail.trim() ? { authorEmail: reviewerEmail.trim() } : {}),
            rating: reviewRating,
            ...(reviewTitle.trim() ? { title: reviewTitle.trim() } : {}),
            comment: reviewComment.trim(),
          }),
        },
      );

      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(err?.message ?? 'Could not submit review.');
      }

      notify.success('Thank you for your review!');
      setReviewerName('');
      setReviewerEmail('');
      setReviewRating(5);
      setReviewTitle('');
      setReviewComment('');
      setReviewFormOpen(false);
      await fetchReviews(product.slug);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading && !product) {
    return (
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-16 sm:px-6 lg:px-8">
        <div className="h-4 w-48 animate-pulse rounded bg-accent" />
        <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-square w-full animate-pulse rounded-2xl border border-border bg-accent/60" />
          </div>
          <div className="space-y-4 lg:col-span-6">
            <div className="h-3.5 w-32 animate-pulse rounded bg-accent" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-accent" />
            <div className="h-8 w-36 animate-pulse rounded bg-accent" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-accent/50" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-secondary">
          404 • Creation Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-primary sm:text-4xl">
          This Fragrance Is Not in Our Vault
        </h1>
        <Link
          href="/shop"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Shop
        </Link>
      </main>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ??
    product.variants[1] ??
    product.variants[0];
  const priceInfo = activeVariant ? getVariantPrice(activeVariant) : null;
  const saved = isWishlisted(product.id);
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const activeImage = productImages[selectedImageIdx] ?? productImages[0] ?? null;

  const displayRating =
    reviewSummary.totalReviews > 0 ? reviewSummary.averageRating : product.rating;
  const displayReviewCount =
    reviewSummary.totalReviews > 0 ? reviewSummary.totalReviews : product.reviewCount;

  const fullDescription = (product.story || product.shortDescription || '').trim();
  const isLongDescription = fullDescription.length > 150;

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categorySlug === product.categorySlug ||
          p.familySlug === product.familySlug ||
          p.isFeatured),
    )
    .slice(0, 4);

  const handleBuyNow = () => {
    if (!activeVariant) return;
    addToCart(product, activeVariant, quantity);
    router.push('/checkout');
  };

  const scrollToWriteReview = () => {
    setReviewFormOpen(true);
    const el = document.getElementById('reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pt-3 pb-16 sm:px-6 lg:px-8 lg:pt-4">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <span>/</span>
        <Link
          href={product.categorySlug ? `/shop?category=${product.categorySlug}` : '/shop'}
          className="hover:text-primary"
        >
          {product.categoryName ?? product.familyName}
        </Link>
        <span>/</span>
        <span className="truncate font-medium text-primary">{product.name}</span>
      </nav>

      {/* Main Two-Column Minimal Product Stage */}
      <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Clean Product Image Showcase */}
        <div className="lg:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {product.badge && (
              <span className="absolute left-4 top-4 z-10 rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                {product.badge}
              </span>
            )}

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label="Toggle wishlist"
              className="absolute right-4 top-4 z-10 inline-flex size-9 items-center justify-center rounded-full border border-border bg-card/90 text-primary backdrop-blur-xs transition-colors hover:border-secondary"
            >
              <Heart className={cn('size-4', saved && 'fill-secondary text-secondary')} />
            </button>

            {activeImage ? (
              <img
                src={activeImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-card to-accent/60 p-8">
                <div className="h-72 w-72 sm:h-88 sm:w-88">
                  <PerfumeBottleVisual
                    style={product.bottleStyle}
                    subtitle={(activeVariant?.concentration ?? 'Eau de Parfum').toUpperCase()}
                    sizeLabel={activeVariant ? activeVariant.size : '50ml'}
                    variant="limited"
                    className="h-full"
                  />
                </div>
              </div>
            )}
          </div>

          {productImages.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
              {productImages.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    'size-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:size-18',
                    idx === selectedImageIdx
                      ? 'border-primary'
                      : 'border-border opacity-70 hover:opacity-100',
                  )}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Minimal Essential Details */}
        <div className="flex flex-col lg:col-span-6">
          {/* Category & Gender */}
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
            {product.categoryName ?? product.familyName} &bull; {product.gender}
          </p>

          {/* Title */}
          <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight text-primary sm:text-4xl">
            {product.name}
          </h1>

          {/* Inline Rating + Write a Review link */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
            {displayRating > 0 && (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:text-secondary"
              >
                <StarRow rating={displayRating} size="sm" />
                <span className="font-semibold">{displayRating.toFixed(1)}</span>
                {displayReviewCount > 0 && (
                  <span className="text-muted-foreground">({displayReviewCount})</span>
                )}
              </a>
            )}
            <span className="text-border">|</span>
            <button
              type="button"
              onClick={scrollToWriteReview}
              className="underline underline-offset-4 hover:text-primary"
            >
              Write a review
            </button>
          </div>

          {/* Direct Clean Price */}
          {priceInfo && (
            <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
              <span className="font-sans text-2xl font-bold text-primary sm:text-3xl">
                {priceInfo.formatted}
              </span>
              {priceInfo.formattedCompareAt && (
                <span className="text-sm text-muted-foreground/70 line-through sm:text-base">
                  {priceInfo.formattedCompareAt}
                </span>
              )}
              {priceInfo.discountPercent && (
                <span className="rounded-md bg-emerald-700/10 px-2 py-0.5 text-xs font-bold text-emerald-800">
                  {priceInfo.discountPercent}% off
                </span>
              )}
            </div>
          )}

          {/* Size Selector */}
          {product.variants.length > 0 && activeVariant && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-primary">
                  Size
                </span>
                <span className="text-muted-foreground">
                  {activeVariant.concentration}
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {product.variants.map((variant) => {
                  const vPrice = getVariantPrice(variant);
                  const isSelected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedSize(variant.size)}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 text-center transition-all',
                        isSelected
                          ? 'border-primary bg-accent/70 shadow-[0_0_0_1px_#583113]'
                          : 'border-border bg-card hover:border-secondary',
                      )}
                    >
                      <span className="text-sm font-semibold text-primary">
                        {variant.size}
                      </span>
                      <span className="mt-0.5 text-xs font-medium text-muted-foreground">
                        {vPrice.formatted}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag + Buy Now */}
          {activeVariant && priceInfo && (
            <div className="mt-6 space-y-2.5">
              <div className="flex gap-2.5">
                <div className="inline-flex h-12 w-28 shrink-0 items-center justify-between rounded-xl border border-border bg-card px-2.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1 text-primary hover:text-secondary"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="font-sans text-sm font-semibold text-primary">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.max(1, activeVariant.stock), q + 1),
                      )
                    }
                    aria-label="Increase quantity"
                    className="p-1 text-primary hover:text-secondary"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={activeVariant.stock <= 0}
                  onClick={() => addToCart(product, activeVariant, quantity)}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-secondary disabled:opacity-50"
                >
                  <ShoppingBag className="size-4" />
                  {activeVariant.stock > 0
                    ? `Add to Bag • ${formatPrice(priceInfo.amount * quantity)}`
                    : 'Out of Stock'}
                </button>
              </div>

              <button
                type="button"
                disabled={activeVariant.stock <= 0}
                onClick={handleBuyNow}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-primary bg-transparent text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>
          )}

          {/* Minimal 3-Item Trust Strip */}
          <div className="mt-6 grid grid-cols-3 gap-2 border-y border-border/70 py-3.5 text-center text-[11px] font-medium text-muted-foreground">
            <div className="flex flex-col items-center gap-1">
              <Truck className="size-4 text-secondary" />
              <span>Fast Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="size-4 text-secondary" />
              <span>Secure Checkout</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Clock className="size-4 text-secondary" />
              <span>{product.longevity}</span>
            </div>
          </div>

          {/* Concise Description with Read More toggle */}
          {fullDescription && (
            <div className="mt-5">
              <p
                className={cn(
                  'text-sm leading-relaxed text-muted-foreground',
                  !descExpanded && isLongDescription && 'line-clamp-3',
                )}
              >
                {fullDescription}
              </p>
              {isLongDescription && (
                <button
                  type="button"
                  onClick={() => setDescExpanded((prev) => !prev)}
                  className="mt-1.5 text-xs font-semibold text-primary underline underline-offset-4 hover:text-secondary"
                >
                  {descExpanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>
          )}

          {/* Collapsible Extra Fragrance Details Accordion */}
          <div className="mt-5 border-t border-border/70">
            <button
              type="button"
              onClick={() => setDetailsOpen((prev) => !prev)}
              aria-expanded={detailsOpen}
              className="flex w-full items-center justify-between py-3.5 text-left text-xs font-bold uppercase tracking-wider text-primary"
            >
              <span>Fragrance Details &amp; Notes</span>
              <ChevronDown
                className={cn(
                  'size-4 text-muted-foreground transition-transform duration-200',
                  detailsOpen && 'rotate-180',
                )}
              />
            </button>
            {detailsOpen && (
              <div className="space-y-3 pb-4 text-xs text-muted-foreground">
                {product.inspiredBy && (
                  <p>
                    <strong className="text-primary">Inspiration:</strong>{' '}
                    {product.inspiredBy}
                  </p>
                )}
                <p>
                  <strong className="text-primary">Longevity &amp; Sillage:</strong>{' '}
                  {product.longevity} &bull; {product.sillage}
                </p>
                {activeVariant && (
                  <p>
                    <strong className="text-primary">SKU:</strong> {activeVariant.sku}
                  </p>
                )}
                {product.notes.top.length > 0 && (
                  <p>
                    <strong className="text-primary">Top Notes:</strong>{' '}
                    {product.notes.top.join(', ')}
                  </p>
                )}
                {product.notes.heart.length > 0 && (
                  <p>
                    <strong className="text-primary">Heart Notes:</strong>{' '}
                    {product.notes.heart.join(', ')}
                  </p>
                )}
                {product.notes.base.length > 0 && (
                  <p>
                    <strong className="text-primary">Base Notes:</strong>{' '}
                    {product.notes.base.join(', ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          CUSTOMER REVIEWS SECTION (LIVE DB BACKED)
         ===================================================================== */}
      <section
        id="reviews"
        className="mt-14 scroll-mt-24 border-t border-border pt-10 sm:mt-16 sm:pt-12"
      >
        <h2 className="text-center font-display text-2xl font-semibold text-primary sm:text-3xl">
          Customer Reviews
        </h2>

        {/* Summary Bar: Score | Rating Distribution | Write Review Button */}
        <div className="mt-7 grid items-center gap-6 rounded-2xl border border-border bg-card p-5 sm:p-7 md:grid-cols-3">
          {/* Left: Overall Rating */}
          <div className="flex flex-col items-center text-center md:border-r md:border-border/70 md:pr-6">
            <div className="flex items-center gap-2">
              <StarRow rating={reviewSummary.averageRating} size="md" />
              <span className="text-sm font-bold text-primary">
                {reviewSummary.totalReviews > 0
                  ? `${reviewSummary.averageRating.toFixed(2)} out of 5`
                  : 'No reviews yet'}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {reviewSummary.totalReviews > 0
                ? `Based on ${reviewSummary.totalReviews} ${
                    reviewSummary.totalReviews === 1 ? 'review' : 'reviews'
                  }`
                : 'Be the first to share your thoughts'}
            </p>
          </div>

          {/* Center: 5-Star to 1-Star Distribution */}
          <div className="space-y-1.5 md:border-r md:border-border/70 md:px-6">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviewSummary.distribution[star] ?? 0;
              const pct =
                reviewSummary.totalReviews > 0
                  ? Math.round((count / reviewSummary.totalReviews) * 100)
                  : 0;
              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-8 shrink-0 font-medium text-primary">
                    {star} ★
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-accent">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-6 shrink-0 text-right text-muted-foreground">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Right: Write a Review CTA */}
          <div className="flex justify-center md:pl-4">
            <button
              type="button"
              onClick={() => setReviewFormOpen((prev) => !prev)}
              className="inline-flex h-11 w-full max-w-xs items-center justify-center rounded-xl bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-soft transition-colors hover:bg-secondary sm:text-sm"
            >
              {reviewFormOpen ? 'Cancel Review' : 'Write a Review'}
            </button>
          </div>
        </div>

        {/* Inline Write a Review Form */}
        {reviewFormOpen && (
          <form
            onSubmit={handleReviewSubmit}
            className="mx-auto mt-6 max-w-2xl rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-7"
          >
            <h3 className="font-display text-lg font-semibold text-primary">
              Share Your Experience
            </h3>

            {/* Interactive Star Picker */}
            <div className="mt-4">
              <span className="block text-xs font-semibold text-primary">
                Rating *
              </span>
              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating ?? reviewRating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                      className="p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        className={cn(
                          'size-6',
                          active
                            ? 'fill-secondary text-secondary'
                            : 'fill-transparent text-border',
                        )}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-medium text-muted-foreground">
                  {reviewRating} / 5
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-primary">Your Name *</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-primary">
                  Email (optional)
                </span>
                <input
                  type="email"
                  value={reviewerEmail}
                  onChange={(e) => setReviewerEmail(e.target.value)}
                  placeholder="For verified buyer badge"
                  className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-xs font-semibold text-primary">
                Review Title (optional)
              </span>
              <input
                type="text"
                maxLength={120}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Summarize your impression"
                className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-xs font-semibold text-primary">Your Review *</span>
              <textarea
                required
                minLength={3}
                maxLength={1200}
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell others about the scent, longevity, and projection..."
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-secondary focus:outline-none"
              />
            </label>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReviewFormOpen(false)}
                className="h-10 rounded-lg border border-border px-4 text-xs font-semibold text-primary hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="h-10 rounded-lg bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-secondary disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}

        {/* Reviews List */}
        {reviewsLoading ? (
          <div className="mt-6 space-y-3">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-24 animate-pulse rounded-xl border border-border bg-card"
              />
            ))}
          </div>
        ) : sortedReviews.length > 0 ? (
          <div className="mt-6">
            <div className="flex items-center justify-end pb-3">
              <select
                aria-label="Sort reviews"
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value as ReviewSort)}
                className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-primary focus:border-secondary focus:outline-none"
              >
                <option value="recent">Most Recent</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
              </select>
            </div>

            <ul className="divide-y divide-border/70 border-t border-border/70">
              {sortedReviews.map((rev) => (
                <li key={rev.id} className="py-5">
                  <div className="flex items-center justify-between gap-2">
                    <StarRow rating={rev.rating} size="sm" />
                    <time className="text-[11px] text-muted-foreground">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </time>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm font-semibold text-primary">
                      {rev.authorName}
                    </span>
                    {rev.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                        <CheckCircle2 className="size-2.5" />
                        Verified
                      </span>
                    )}
                  </div>

                  {rev.title && (
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {rev.title}
                    </p>
                  )}
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {rev.comment}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            No customer reviews yet. Click &ldquo;Write a Review&rdquo; above to share the first
            review.
          </p>
        )}
      </section>

      {/* Related Creations */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-border pt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">
              You May Also Like
            </h2>
            <Link
              href="/shop"
              className="text-xs font-semibold text-secondary hover:text-primary"
            >
              View All →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
