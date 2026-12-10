'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SUPPORTED_COUNTRIES,
  formatCountryPrice,
  mapApiProductToPerfumeProduct,
  type ApiProductPayload,
  type CountryCode,
  type CountryConfig,
  type PerfumeProduct,
  type ProductVariant,
  type StoreCategory,
} from '@/lib/store-data';
import { notify } from '@/lib/notify';

export interface CartLineItem {
  productId: string;
  productSlug: string;
  productName: string;
  inspiredBy: string;
  familyName: string;
  variantId: string;
  sku: string;
  size: ProductVariant['size'];
  concentration: ProductVariant['concentration'];
  quantity: number;
  imageUrl?: string | null;
  prices?: ProductVariant['prices'];
  bottleStyle: PerfumeProduct['bottleStyle'];
}

export interface DemoOrder {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED';
  countryCode: CountryCode;
  currency: string;
  paymentGateway: 'RAZORPAY' | 'STRIPE';
  paymentStatus: 'PAID';
  subtotal: number;
  shippingFee: number;
  total: number;
  shippingAddress: {
    fullName: string;
    email: string;
    phone: string;
    line1: string;
    city: string;
    postalCode: string;
    countryName: string;
  };
  items: Array<
    CartLineItem & {
      unitPrice: number;
      lineTotal: number;
    }
  >;
}

interface StoreContextValue {
  products: PerfumeProduct[];
  categories: StoreCategory[];
  catalogLoading: boolean;
  country: CountryConfig;
  setCountryCode: (code: CountryCode) => void;
  formatPrice: (amount: number) => string;
  getVariantPrice: (variant: ProductVariant) => {
    amount: number;
    compareAtAmount?: number;
    formatted: string;
    formattedCompareAt?: string;
    discountPercent?: number;
  };
  getCartItemUnitPrice: (item: CartLineItem) => number;
  getCartItemImage: (item: CartLineItem) => string | null;
  cart: CartLineItem[];
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  addToCart: (product: PerfumeProduct, variant?: ProductVariant, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string, productName?: string) => void;
  isWishlisted: (productId: string) => boolean;
  orders: DemoOrder[];
  placeOrder: (address: DemoOrder['shippingAddress']) => DemoOrder;
}

const STORAGE_KEYS = {
  COUNTRY: 'ezzance_country_v1',
  COUNTRY_MANUAL: 'ezzance_country_manual_v1',
  CART: 'ezzance_cart_v1',
  WISHLIST: 'ezzance_wishlist_v1',
  ORDERS: 'ezzance_orders_v1',
};

/**
 * Maps the visitor's IANA timezone & locale to the matching Ezzance country market
 * when no CDN geo-IP header is present (e.g. local development or direct connection).
 */
function detectCountryFromBrowser(): CountryCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Qatar') return 'QA';
    if (tz === 'Asia/Dubai' || tz === 'Asia/Muscat') return 'AE';
    if (tz === 'Asia/Riyadh' || tz === 'Asia/Kuwait' || tz === 'Asia/Bahrain') return 'SA';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
    if (tz === 'Europe/London') return 'GB';
    if (tz.startsWith('America/')) return 'US';

    const lang = navigator.language || '';
    if (lang.endsWith('-QA')) return 'QA';
    if (lang.endsWith('-AE')) return 'AE';
    if (lang.endsWith('-SA')) return 'SA';
    if (lang.endsWith('-IN')) return 'IN';
    if (lang.endsWith('-GB')) return 'GB';
    if (lang.endsWith('-US')) return 'US';
  } catch {
    // Fallback to India
  }
  return 'IN';
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<PerfumeProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [countryCode, setCountryCodeState] = useState<CountryCode>('IN');
  const [cart, setCart] = useState<CartLineItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Fetch live products & categories strictly from NestJS API + DB
  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    let cancelled = false;

    void Promise.all([
      fetch(`${apiBase}/products`)
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: { data?: ApiProductPayload[] } | null) => {
          const rows = payload?.data ?? [];
          if (!cancelled) {
            setProducts(rows.map(mapApiProductToPerfumeProduct));
          }
        })
        .catch(() => {
          if (!cancelled) setProducts([]);
        }),
      fetch(`${apiBase}/categories`)
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: { data?: StoreCategory[] } | null) => {
          const rows = payload?.data?.filter((c) => c.isActive !== false) ?? [];
          if (!cancelled) {
            setCategories(rows);
          }
        })
        .catch(() => {
          if (!cancelled) setCategories([]);
        }),
    ]).finally(() => {
      if (!cancelled) setCatalogLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
        if (savedCart) setCart(JSON.parse(savedCart) as CartLineItem[]);
        const savedWishlist = localStorage.getItem(STORAGE_KEYS.WISHLIST);
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist) as string[]);
        const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
        if (savedOrders) setOrders(JSON.parse(savedOrders) as DemoOrder[]);

        const manualOverride = localStorage.getItem(STORAGE_KEYS.COUNTRY_MANUAL);
        const savedCountry = localStorage.getItem(STORAGE_KEYS.COUNTRY) as CountryCode | null;

        if (
          manualOverride === 'true' &&
          savedCountry &&
          SUPPORTED_COUNTRIES.some((c) => c.code === savedCountry)
        ) {
          setCountryCodeState(savedCountry);
          return;
        }

        // 1. Instant client timezone/locale detection (e.g. Asia/Qatar -> QA, Asia/Kolkata -> IN)
        const tzDetected = detectCountryFromBrowser();
        setCountryCodeState(tzDetected);

        // 2. Refine with server/CDN Geo-IP header detection (/api/geo)
        void fetch('/api/geo')
          .then((r) => (r.ok ? r.json() : null))
          .then((data: { detectedCountryCode?: CountryCode | null } | null) => {
            if (
              data?.detectedCountryCode &&
              SUPPORTED_COUNTRIES.some((c) => c.code === data.detectedCountryCode)
            ) {
              setCountryCodeState(data.detectedCountryCode);
            }
          })
          .catch(() => null);
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COUNTRY, countryCode);
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // Ignore storage write errors
    }
  }, [countryCode, cart, wishlist, orders]);

  const country = useMemo(
    () => SUPPORTED_COUNTRIES.find((c) => c.code === countryCode) ?? SUPPORTED_COUNTRIES[0]!,
    [countryCode],
  );

  const setCountryCode = (code: CountryCode) => {
    const next = SUPPORTED_COUNTRIES.find((c) => c.code === code);
    if (!next) return;
    setCountryCodeState(code);
    try {
      localStorage.setItem(STORAGE_KEYS.COUNTRY_MANUAL, 'true');
    } catch {
      // Ignore storage error
    }
    notify.info(`Region switched to ${next.name} (${next.currency})`);
  };

  const formatPrice = (amount: number) => formatCountryPrice(amount, country);

  const getVariantPrice = (variant: ProductVariant) => {
    const entry = variant.prices[country.code] ?? variant.prices.IN;
    const formatted = formatCountryPrice(entry.amount, country);
    const formattedCompareAt = entry.compareAtAmount
      ? formatCountryPrice(entry.compareAtAmount, country)
      : undefined;
    const discountPercent =
      entry.compareAtAmount && entry.compareAtAmount > entry.amount
        ? Math.round(((entry.compareAtAmount - entry.amount) / entry.compareAtAmount) * 100)
        : undefined;
    return {
      amount: entry.amount,
      compareAtAmount: entry.compareAtAmount,
      formatted,
      formattedCompareAt,
      discountPercent,
    };
  };

  const addToCart = (
    product: PerfumeProduct,
    variant: ProductVariant = product.variants[1] ?? product.variants[0]!,
    quantity = 1,
  ) => {
    if (variant.stock < quantity) {
      notify.error('Requested quantity is unavailable.');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.variantId === variant.id);
      if (existing) {
        const nextQty = Math.min(variant.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.variantId === variant.id ? { ...item, quantity: nextQty } : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          inspiredBy: product.inspiredBy,
          familyName: product.familyName,
          variantId: variant.id,
          sku: variant.sku,
          size: variant.size,
          concentration: variant.concentration,
          quantity,
          imageUrl: product.imageUrl ?? null,
          prices: variant.prices,
          bottleStyle: product.bottleStyle,
        },
      ];
    });
    notify.success(`${product.name} (${variant.size}) added to bag.`);
    setIsCartOpen(true);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.variantId === variantId ? { ...item, quantity } : item)),
    );
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
    notify.info('Item removed from your shopping bag.');
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string, productName?: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        if (productName) notify.info(`${productName} removed from saved scents.`);
        return prev.filter((id) => id !== productId);
      }
      if (productName) notify.success(`${productName} saved to your wishlist.`);
      return [...prev, productId];
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const getCartItemUnitPrice = (item: CartLineItem): number => {
    const liveProduct = products.find(
      (p) => p.id === item.productId || p.slug === item.productSlug,
    );
    const liveVariant =
      liveProduct?.variants.find((v) => v.id === item.variantId) ??
      liveProduct?.variants.find((v) => v.size === item.size);
    if (liveVariant) {
      return liveVariant.prices[country.code]?.amount ?? liveVariant.prices.IN.amount;
    }
    if (item.prices) {
      return item.prices[country.code]?.amount ?? item.prices.IN.amount;
    }
    return 0;
  };

  const getCartItemImage = (item: CartLineItem): string | null => {
    const liveProduct = products.find(
      (p) => p.id === item.productId || p.slug === item.productSlug,
    );
    return liveProduct?.imageUrl ?? item.imageUrl ?? null;
  };

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const liveProduct = products.find(
        (p) => p.id === item.productId || p.slug === item.productSlug,
      );
      const liveVariant =
        liveProduct?.variants.find((v) => v.id === item.variantId) ??
        liveProduct?.variants.find((v) => v.size === item.size);
      const price = liveVariant
        ? (liveVariant.prices[country.code]?.amount ?? liveVariant.prices.IN.amount)
        : (item.prices?.[country.code]?.amount ?? item.prices?.IN.amount ?? 0);
      return sum + price * item.quantity;
    }, 0);
  }, [cart, country, products]);

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    return subtotal >= country.freeShippingThreshold ? 0 : country.shippingFee;
  }, [cart.length, subtotal, country]);

  const total = subtotal + shippingFee;

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const placeOrder = (shippingAddress: DemoOrder['shippingAddress']): DemoOrder => {
    const num = Math.floor(1050 + Math.random() * 8900);
    const items = cart.map((item) => {
      const unitPrice = getCartItemUnitPrice(item);
      return {
        ...item,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

    const newOrder: DemoOrder = {
      id: `ord-${num}`,
      orderNumber: `EZ-2026-${num}`,
      createdAt: new Date().toISOString(),
      status: 'CONFIRMED',
      countryCode: country.code,
      currency: country.currency,
      paymentGateway: country.paymentGateway,
      paymentStatus: 'PAID',
      subtotal,
      shippingFee,
      total,
      shippingAddress,
      items,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    notify.success('Order placed successfully.');

    // Asynchronously sync the order & payment verification with the live NestJS API + Neon DB
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
    void (async () => {
      try {
        const orderRes = await fetch(`${apiBase}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            countryCode: country.code,
            items: cart.map((item) => ({ sku: item.sku, quantity: item.quantity })),
            shippingAddress: {
              fullName: shippingAddress.fullName,
              email: shippingAddress.email,
              phone: shippingAddress.phone,
              line1: shippingAddress.line1,
              city: shippingAddress.city,
              postalCode: shippingAddress.postalCode,
            },
          }),
        });
        if (!orderRes.ok) return;
        const orderJson = (await orderRes.json()) as {
          data?: { id?: string; orderNumber?: string };
        };
        const backendOrderId = orderJson.data?.id;
        if (!backendOrderId) return;

        const sessionRes = await fetch(`${apiBase}/payments/create-session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: backendOrderId }),
        });
        if (!sessionRes.ok) return;
        const sessionJson = (await sessionRes.json()) as {
          data?: {
            gateway?: 'RAZORPAY' | 'STRIPE';
            razorpayOrderId?: string;
            paymentIntentId?: string;
            sandboxTestHelper?: {
              razorpayPaymentId: string;
              razorpaySignature: string;
            };
          };
        };

        if (
          sessionJson.data?.gateway === 'RAZORPAY' &&
          sessionJson.data.razorpayOrderId &&
          sessionJson.data.sandboxTestHelper
        ) {
          await fetch(`${apiBase}/payments/razorpay/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: backendOrderId,
              razorpayOrderId: sessionJson.data.razorpayOrderId,
              razorpayPaymentId: sessionJson.data.sandboxTestHelper.razorpayPaymentId,
              razorpaySignature: sessionJson.data.sandboxTestHelper.razorpaySignature,
            }),
          });
        } else if (
          sessionJson.data?.gateway === 'STRIPE' &&
          sessionJson.data.paymentIntentId
        ) {
          await fetch(`${apiBase}/payments/stripe/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: backendOrderId,
              paymentIntentId: sessionJson.data.paymentIntentId,
            }),
          });
        }
      } catch {
        // Offline fallback keeps local order intact
      }
    })();

    return newOrder;
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        catalogLoading,
        country,
        setCountryCode,
        formatPrice,
        getVariantPrice,
        getCartItemUnitPrice,
        getCartItemImage,
        cart,
        cartCount,
        subtotal,
        shippingFee,
        total,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        wishlist,
        toggleWishlist,
        isWishlisted,
        orders,
        placeOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
