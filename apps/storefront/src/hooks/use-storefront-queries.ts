'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  mapApiProductToPerfumeProduct,
  type ApiProductPayload,
  type PerfumeProduct,
  type StoreCategory,
} from '@/lib/store-data';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export interface HeroSlideBanner {
  id?: string;
  slot: string;
  number: string;
  title?: string;
  ctaHref: string;
  imageUrl?: string;
  mobileImageUrl?: string;
}

export interface StorePublicSettings {
  storeName?: string;
  tagline?: string;
  supportEmail?: string;
  whatsappCommunityUrl?: string | null;
}

export interface ProductReviewItem {
  id: string;
  authorName: string;
  rating: number;
  title?: string | null;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: Record<number, number>;
}

export interface ProductReviewsResponse {
  summary: ReviewSummary;
  reviews: ProductReviewItem[];
}

export interface CreateReviewInput {
  authorName: string;
  authorEmail?: string;
  rating: number;
  title?: string;
  comment: string;
}

export const storefrontKeys = {
  all: ['storefront'] as const,
  products: () => [...storefrontKeys.all, 'products'] as const,
  product: (slug: string) => [...storefrontKeys.all, 'product', slug] as const,
  productReviews: (slug: string) =>
    [...storefrontKeys.all, 'product', slug, 'reviews'] as const,
  categories: () => [...storefrontKeys.all, 'categories'] as const,
  banners: () => [...storefrontKeys.all, 'banners'] as const,
  settings: () => [...storefrontKeys.all, 'settings'] as const,
};

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const errPayload = (await res.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(errPayload?.message ?? `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export function useProductsQuery() {
  return useQuery<PerfumeProduct[]>({
    queryKey: storefrontKeys.products(),
    queryFn: async () => {
      const payload = await fetchJson<{ data?: ApiProductPayload[] }>(
        `${API_BASE}/products`,
      );
      return (payload.data ?? []).map(mapApiProductToPerfumeProduct);
    },
    staleTime: 2 * 60_000,
  });
}

export function useCategoriesQuery() {
  return useQuery<StoreCategory[]>({
    queryKey: storefrontKeys.categories(),
    queryFn: async () => {
      const payload = await fetchJson<{ data?: StoreCategory[] }>(
        `${API_BASE}/categories`,
      );
      return (payload.data ?? []).filter((c) => c.isActive !== false);
    },
    staleTime: 5 * 60_000,
  });
}

export function useHeroBannersQuery() {
  return useQuery<HeroSlideBanner[]>({
    queryKey: storefrontKeys.banners(),
    queryFn: async () => {
      const payload = await fetchJson<{
        data?: Array<{
          id: string;
          slot: string;
          title?: string;
          ctaHref?: string;
          imageUrl?: string;
          mobileImageUrl?: string;
          isActive?: boolean;
        }>;
      }>(`${API_BASE}/cms/banners`);

      const rows = (payload.data ?? []).filter(
        (b) =>
          b.isActive !== false &&
          Boolean(
            (b.imageUrl && b.imageUrl.trim()) ||
              (b.mobileImageUrl && b.mobileImageUrl.trim()),
          ),
      );

      return rows.map((row, idx) => ({
        id: row.id,
        slot: row.slot,
        number: String(idx + 1).padStart(2, '0'),
        title: row.title || '',
        ctaHref: row.ctaHref || '/shop',
        imageUrl: row.imageUrl ?? '',
        mobileImageUrl: row.mobileImageUrl ?? '',
      }));
    },
    staleTime: 5 * 60_000,
  });
}

export function useStoreSettingsQuery() {
  return useQuery<StorePublicSettings>({
    queryKey: storefrontKeys.settings(),
    queryFn: async () => {
      const payload = await fetchJson<{ data?: StorePublicSettings }>(
        `${API_BASE}/settings`,
      );
      return payload.data ?? {};
    },
    staleTime: 5 * 60_000,
  });
}

export function useProductDetailQuery(slug: string) {
  const queryClient = useQueryClient();

  return useQuery<PerfumeProduct | null>({
    queryKey: storefrontKeys.product(slug),
    enabled: Boolean(slug),
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/products/${encodeURIComponent(slug)}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`Failed to load product (${res.status})`);
      const payload = (await res.json()) as { data?: ApiProductPayload };
      return payload.data ? mapApiProductToPerfumeProduct(payload.data) : null;
    },
    placeholderData: () => {
      const cachedList = queryClient.getQueryData<PerfumeProduct[]>(
        storefrontKeys.products(),
      );
      return cachedList?.find((p) => p.slug === slug || p.id === slug);
    },
    staleTime: 2 * 60_000,
  });
}

export function useProductReviewsQuery(slug: string) {
  return useQuery<ProductReviewsResponse>({
    queryKey: storefrontKeys.productReviews(slug),
    enabled: Boolean(slug),
    queryFn: async () => {
      const payload = await fetchJson<{ data?: ProductReviewsResponse }>(
        `${API_BASE}/products/${encodeURIComponent(slug)}/reviews`,
      );
      return (
        payload.data ?? {
          summary: {
            averageRating: 0,
            totalReviews: 0,
            distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
          },
          reviews: [],
        }
      );
    },
    staleTime: 60_000,
  });
}

export function useCreateReviewMutation(slug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateReviewInput) => {
      return fetchJson<{ data?: ProductReviewItem }>(
        `${API_BASE}/products/${encodeURIComponent(slug)}/reviews`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        },
      );
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: storefrontKeys.productReviews(slug),
        }),
        queryClient.invalidateQueries({
          queryKey: storefrontKeys.product(slug),
        }),
        queryClient.invalidateQueries({
          queryKey: storefrontKeys.products(),
        }),
      ]);
    },
  });
}
