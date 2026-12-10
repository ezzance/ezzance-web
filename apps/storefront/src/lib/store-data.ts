export type CountryCode = 'IN' | 'AE' | 'QA' | 'SA' | 'US' | 'GB';

export type CurrencyCode = 'INR' | 'AED' | 'QAR' | 'SAR' | 'USD' | 'GBP';

export type PaymentGateway = 'RAZORPAY' | 'STRIPE';

export interface CountryConfig {
  code: CountryCode;
  name: string;
  flag: string;
  currency: CurrencyCode;
  symbol: string;
  paymentGateway: PaymentGateway;
  paymentLabel: string;
  freeShippingThreshold: number;
  shippingFee: number;
}

export type VariantSize = '30ml' | '50ml' | '100ml';

export interface ProductVariant {
  id: string;
  sku: string;
  size: VariantSize;
  concentration: 'Eau de Parfum' | 'Extrait de Parfum';
  stock: number;
  /** Manually configured country-specific prices (never auto-converted via live FX). */
  prices: Record<
    CountryCode,
    {
      amount: number;
      compareAtAmount?: number;
      currency: CurrencyCode;
    }
  >;
}

export type FragranceFamilySlug =
  | 'fresh-citrus'
  | 'floral'
  | 'woody'
  | 'oud'
  | 'oriental';

export type ProductCategorySlug =
  | 'perfumes'
  | 'musk-oil'
  | 'body-mist'
  | 'hair-mist'
  | 'air-freshener'
  | 'travel-spray'
  | 'bukhoor';

export interface ProductCategory {
  slug: ProductCategorySlug;
  name: string;
  tagline: string;
  description: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    slug: 'perfumes',
    name: 'Perfumes',
    tagline: 'Artisanal Eau de Parfum & Extrait',
    description: 'Masterfully blended Eau de Parfum and Extrait de Parfum inspired by world-renowned icons.',
  },
  {
    slug: 'musk-oil',
    name: 'Musk Oil',
    tagline: 'Pure Silk Concentrated Attar & Oils',
    description: 'Non-alcoholic, pure oil essences crafted with velvety white musk, royal amber, and precious botanicals.',
  },
  {
    slug: 'body-mist',
    name: 'Body Mist',
    tagline: 'Light, Refreshing All-Day Body Veil',
    description: 'Refreshing, hydrating all-over fragrance mists crafted with botanical extracts for an airy signature.',
  },
  {
    slug: 'hair-mist',
    name: 'Hair Mist',
    tagline: 'Nourishing & Silky Fragrance Mist',
    description: 'Infused with pro-vitamins and nourishing silk proteins, designed to delicately scent and condition.',
  },
  {
    slug: 'air-freshener',
    name: 'Air Freshener',
    tagline: 'Luxury Ambience & Linen Fragrance',
    description: 'Transformative interior sprays formulated with fine perfumery oils to elevate homes and executive suites.',
  },
  {
    slug: 'travel-spray',
    name: 'Travel Spray',
    tagline: 'Pocket-Sized Atelier Sprays',
    description: 'Refillable, pocket-sized atomizers wrapped in leatherette, ideal for effortless on-the-go reapplication.',
  },
  {
    slug: 'bukhoor',
    name: 'Bukhoor',
    tagline: 'Royal Agarwood Chips & Tablets',
    description: 'Traditional Middle Eastern incense chips and aromatic tablets infused with pure oud oil and floral resins.',
  },
];

export interface FragranceFamily {
  slug: FragranceFamilySlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  notesPreview: string[];
  accentGradient: string;
  bottleTint: string;
  productCount: number;
}

export type ProductBadge = 'Bestseller' | 'New' | 'Popular' | 'Limited';

export interface StoreCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  tagline?: string | null;
  description?: string | null;
  notesPreview?: string[];
  imageUrl?: string | null;
  isActive?: boolean;
  sortOrder?: number;
  productCount: number;
}

export interface PerfumeProduct {
  id: string;
  slug: string;
  name: string;
  inspiredBy: string;
  subtitle: string;
  badge?: ProductBadge;
  imageUrl?: string | null;
  images?: string[];
  categorySlug?: string;
  categoryName?: string;
  familySlug: string;
  familyName: string;
  gender: 'Men' | 'Women' | 'Unisex';
  rating: number;
  reviewCount: number;
  isFeatured: boolean;
  isBestseller: boolean;
  isLimitedEdition: boolean;
  isNewArrival: boolean;
  shortDescription: string;
  story: string;
  longevity: string;
  sillage: string;
  occasion: string[];
  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };
  bottleStyle: {
    glassColor: string;
    liquidColor: string;
    capColor: string;
    labelBg: string;
    labelText: string;
    shape: 'square' | 'cylinder' | 'atelier' | 'noir';
  };
  variants: ProductVariant[];
}

export const SUPPORTED_COUNTRIES: CountryConfig[] = [
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    symbol: '₹',
    paymentGateway: 'RAZORPAY',
    paymentLabel: 'Razorpay (UPI, Cards, NetBanking, Wallets)',
    freeShippingThreshold: 1999,
    shippingFee: 99,
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    currency: 'AED',
    symbol: 'AED ',
    paymentGateway: 'STRIPE',
    paymentLabel: 'Stripe (Visa, Mastercard, Apple Pay)',
    freeShippingThreshold: 250,
    shippingFee: 20,
  },
  {
    code: 'QA',
    name: 'Qatar',
    flag: '🇶🇦',
    currency: 'QAR',
    symbol: 'QAR ',
    paymentGateway: 'STRIPE',
    paymentLabel: 'Stripe (International Cards & Apple Pay)',
    freeShippingThreshold: 260,
    shippingFee: 25,
  },
  {
    code: 'SA',
    name: 'Saudi Arabia',
    flag: '🇸🇦',
    currency: 'SAR',
    symbol: 'SAR ',
    paymentGateway: 'STRIPE',
    paymentLabel: 'Stripe (Cards & Apple Pay)',
    freeShippingThreshold: 280,
    shippingFee: 25,
  },
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    symbol: '$',
    paymentGateway: 'STRIPE',
    paymentLabel: 'Stripe (Cards, Apple Pay, Google Pay)',
    freeShippingThreshold: 85,
    shippingFee: 9,
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    symbol: '£',
    paymentGateway: 'STRIPE',
    paymentLabel: 'Stripe (Cards, Apple Pay)',
    freeShippingThreshold: 70,
    shippingFee: 7,
  },
];

export const FRAGRANCE_FAMILIES: FragranceFamily[] = [
  {
    slug: 'fresh-citrus',
    name: 'Fresh & Citrus',
    shortName: 'Fresh',
    tagline: 'Crisp bergamot, marine breeze & alpine streams',
    description:
      'Sun-drenched Mediterranean citrus, sparkling neroli, and cool mountain air crafted for effortless daytime sophistication.',
    notesPreview: ['Calabrian Bergamot', 'Green Mandarin', 'Alpine Musk', 'Sea Salt'],
    accentGradient: 'from-[#F7EEE4] via-[#F1D8BB] to-[#B47C47]',
    bottleTint: '#F1D8BB',
    productCount: 16,
  },
  {
    slug: 'floral',
    name: 'Floral',
    shortName: 'Floral',
    tagline: 'Velvet damascan rose, white jasmine & iris',
    description:
      'Luminous bouquets of Grasse jasmine, velvety tuberose, and powdery iris wrapped in warm cashmere woods.',
    notesPreview: ['Grasse Jasmine', 'Damask Rose', 'White Peony', 'Cashmere Musk'],
    accentGradient: 'from-[#FFFBF7] via-[#F1D8BB] to-[#B47C47]',
    bottleTint: '#F7EEE4',
    productCount: 14,
  },
  {
    slug: 'woody',
    name: 'Woody',
    shortName: 'Woody',
    tagline: 'Aged sandalwood, atlas cedar & smoky vetiver',
    description:
      'Architectural compositions of Mysore sandalwood, dry cedarwood, and earthy Haitian vetiver with commanding presence.',
    notesPreview: ['Mysore Sandalwood', 'Atlas Cedar', 'Haitian Vetiver', 'Cardamom'],
    accentGradient: 'from-[#F1D8BB] via-[#B47C47] to-[#583113]',
    bottleTint: '#B47C47',
    productCount: 18,
  },
  {
    slug: 'oud',
    name: 'Oud',
    shortName: 'Oud',
    tagline: 'Rare agarwood, royal saffron & smoky incense',
    description:
      'Opulent Middle Eastern agarwood infused with royal saffron, dark rose, and resinous labdanum for unforgettable nights.',
    notesPreview: ['Cambodian Oud', 'Royal Saffron', 'Smoky Incense', 'Leather'],
    accentGradient: 'from-[#F1D8BB] via-[#B47C47] to-[#583113]',
    bottleTint: '#583113',
    productCount: 12,
  },
  {
    slug: 'oriental',
    name: 'Oriental',
    shortName: 'Oriental',
    tagline: 'Golden amber, Madagascar vanilla & roasted tonka',
    description:
      'Sensual elixirs of molten amber, spiced cinnamon, roasted tonka bean, and bourbon vanilla with 14+ hour longevity.',
    notesPreview: ['Golden Amber', 'Madagascar Vanilla', 'Tonka Bean', 'Cinnamon Bark'],
    accentGradient: 'from-[#F7EEE4] via-[#F1D8BB] to-[#B47C47]',
    bottleTint: '#B47C47',
    productCount: 15,
  },
];

function buildVariants(
  skuPrefix: string,
  inr50: number,
  inrCompare50: number | undefined,
  aed50: number,
  qar50: number,
  sar50: number,
  usd50: number,
  gbp50: number,
  stocks: [number, number, number] = [28, 45, 19],
): ProductVariant[] {
  const scale = (base: number, factor: number) => Math.round(base * factor);
  return [
    {
      id: `${skuPrefix}-30`,
      sku: `${skuPrefix}-30ML`,
      size: '30ml',
      concentration: 'Eau de Parfum',
      stock: stocks[0],
      prices: {
        IN: {
          amount: scale(inr50, 0.72),
          compareAtAmount: inrCompare50 ? scale(inrCompare50, 0.72) : undefined,
          currency: 'INR',
        },
        AE: { amount: scale(aed50, 0.75), currency: 'AED' },
        QA: { amount: scale(qar50, 0.75), currency: 'QAR' },
        SA: { amount: scale(sar50, 0.75), currency: 'SAR' },
        US: { amount: scale(usd50, 0.75), currency: 'USD' },
        GB: { amount: scale(gbp50, 0.75), currency: 'GBP' },
      },
    },
    {
      id: `${skuPrefix}-50`,
      sku: `${skuPrefix}-50ML`,
      size: '50ml',
      concentration: 'Eau de Parfum',
      stock: stocks[1],
      prices: {
        IN: { amount: inr50, compareAtAmount: inrCompare50, currency: 'INR' },
        AE: { amount: aed50, currency: 'AED' },
        QA: { amount: qar50, currency: 'QAR' },
        SA: { amount: sar50, currency: 'SAR' },
        US: { amount: usd50, currency: 'USD' },
        GB: { amount: gbp50, currency: 'GBP' },
      },
    },
    {
      id: `${skuPrefix}-100`,
      sku: `${skuPrefix}-100ML`,
      size: '100ml',
      concentration: 'Extrait de Parfum',
      stock: stocks[2],
      prices: {
        IN: {
          amount: scale(inr50, 1.45),
          compareAtAmount: inrCompare50 ? scale(inrCompare50, 1.45) : undefined,
          currency: 'INR',
        },
        AE: { amount: scale(aed50, 1.45), currency: 'AED' },
        QA: { amount: scale(qar50, 1.45), currency: 'QAR' },
        SA: { amount: scale(sar50, 1.45), currency: 'SAR' },
        US: { amount: scale(usd50, 1.45), currency: 'USD' },
        GB: { amount: scale(gbp50, 1.45), currency: 'GBP' },
      },
    },
  ];
}

export const PERFUME_CATALOG: PerfumeProduct[] = [
  {
    id: 'prod-1',
    slug: 'creed-silver-mountain-water',
    name: 'Creed Silver Mountain Water',
    inspiredBy: 'Inspired by Creed Silver Mountain Water',
    subtitle: 'Alpine Citrus & Crisp Green Tea',
    badge: 'Bestseller',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'fresh-citrus',
    familyName: 'Fresh & Citrus',
    gender: 'Unisex',
    rating: 4.9,
    reviewCount: 342,
    isFeatured: true,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'Bracing alpine streams, sparkling bergamot, green tea leaf, and blackcurrant over luminous white musk.',
    story:
      'Crafted to evoke crisp snow-melt streams rushing through the Swiss Alps. Opening with radiant bergamot and mandarin, it unfolds into an aromatic heart of green tea and blackcurrant bud before settling on a mineral sandalwood and white musk base.',
    longevity: '10 – 12 Hours',
    sillage: 'Moderate to Strong',
    occasion: ['Daytime Signature', 'Office & Executive', 'Summer Evenings'],
    notes: {
      top: ['Calabrian Bergamot', 'Sicilian Mandarin', 'Neroli'],
      heart: ['Alpine Green Tea', 'Blackcurrant Bud', 'Ozonic Accord'],
      base: ['Sandalwood', 'White Musk', 'Galbanum', 'Petitgrain'],
    },
    bottleStyle: {
      glassColor: '#EDE6DC',
      liquidColor: '#F7EEE4',
      capColor: '#2B190A',
      labelBg: '#F7EEE4',
      labelText: '#4F2C10',
      shape: 'cylinder',
    },
    variants: buildVariants('EZ-SMW', 1990, 2490, 115, 120, 125, 38, 32, [34, 52, 21]),
  },
  {
    id: 'prod-2',
    slug: 'dior-sauvage-elixir',
    name: 'Dior Sauvage Elixir',
    inspiredBy: 'Inspired by Dior Sauvage Elixir',
    subtitle: 'Spiced Grapefruit, Organic Lavender & Rich Woods',
    badge: 'New',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'woody',
    familyName: 'Woody',
    gender: 'Men',
    rating: 4.9,
    reviewCount: 289,
    isFeatured: true,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: true,
    shortDescription:
      'An extraordinarily concentrated elixir balancing vibrant cinnamon, nutmeg, and cardamom with bespoke lavender and dark licorice woods.',
    story:
      'A nocturnal concentration that pushes freshness into dark territory. Zesty grapefruit collides with warm winter spices before melting into Nyons lavender and a deep, resinous base of Haitian vetiver and amber.',
    longevity: '14+ Hours',
    sillage: 'Commanding Projection',
    occasion: ['Evening Wear', 'Formal Events', 'Signature Night Out'],
    notes: {
      top: ['Ceylon Cinnamon', 'Nutmeg', 'Cardamom', 'Pink Grapefruit'],
      heart: ['Fine Lavender Essence', 'Clary Sage'],
      base: ['Licorice', 'Sandalwood', 'Golden Amber', 'Patchouli', 'Haitian Vetiver'],
    },
    bottleStyle: {
      glassColor: '#8B5A2E',
      liquidColor: '#B47C47',
      capColor: '#583113',
      labelBg: '#F1D8BB',
      labelText: '#583113',
      shape: 'noir',
    },
    variants: buildVariants('EZ-SVE', 1990, 2390, 115, 120, 125, 38, 32, [22, 40, 18]),
  },
  {
    id: 'prod-3',
    slug: 'tom-ford-oud-wood',
    name: 'Tom Ford Oud Wood',
    inspiredBy: 'Inspired by Tom Ford Private Blend Oud Wood',
    subtitle: 'Rare Agarwood, Rosewood & Cardamom',
    badge: 'Popular',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'oud',
    familyName: 'Oud',
    gender: 'Unisex',
    rating: 4.95,
    reviewCount: 418,
    isFeatured: true,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'Smoky rare oud wood, Brazilian rosewood, and eastern spices wrapped in creamy sandalwood, tonka bean, and sensual amber.',
    story:
      'One of the rarest and most precious ingredients in a perfumer’s arsenal, agarwood is burned in the incense-filled temples of Bhutan. Paired with exotic rosewood, cardamom, and Sichuan pepper, it creates meditative warmth and unmistakable luxury.',
    longevity: '12 – 14 Hours',
    sillage: 'Strong & Refined',
    occasion: ['Luxury Gatherings', 'Black Tie', 'Autumn & Winter'],
    notes: {
      top: ['Brazilian Rosewood', 'Cardamom', 'Sichuan Pepper'],
      heart: ['Rare Agarwood (Oud)', 'Mysore Sandalwood', 'Vetiver'],
      base: ['Tonka Bean', 'Vanilla Bean', 'Warm Amber'],
    },
    bottleStyle: {
      glassColor: '#6E4521',
      liquidColor: '#B67C42',
      capColor: '#2B190A',
      labelBg: '#F1D7BA',
      labelText: '#4F2C10',
      shape: 'square',
    },
    variants: buildVariants('EZ-TFOW', 2490, 2990, 140, 145, 150, 46, 38, [18, 30, 14]),
  },
  {
    id: 'prod-4',
    slug: 'armani-stronger-with-you',
    name: 'Armani Stronger With You',
    inspiredBy: 'Inspired by Emporio Armani Stronger With You Intensely',
    subtitle: 'Glazed Chestnut, Roasted Vanilla & Amber Wood',
    badge: 'Limited',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'oriental',
    familyName: 'Oriental',
    gender: 'Men',
    rating: 4.88,
    reviewCount: 256,
    isFeatured: true,
    isBestseller: false,
    isLimitedEdition: true,
    isNewArrival: false,
    shortDescription:
      'Addictive pink pepper, caramelized chestnut, cinnamon, and suede accord layered over Madagascar vanilla and amber.',
    story:
      'Warm, magnetic, and deeply enveloping. Spicy pink pepper and juniper open into an aromatic heart of lavender and sage, anchored by a signature sugar-coated chestnut, toffee, and bourbon vanilla dry-down.',
    longevity: '12+ Hours',
    sillage: 'Strong & Enveloping',
    occasion: ['Date Night', 'Celebrations', 'Cool Evenings'],
    notes: {
      top: ['Pink Pepper', 'Juniper Berry', 'Violet Leaf'],
      heart: ['Toffee Cinnamon', 'Glazed Chestnut', 'Lavender', 'Sage'],
      base: ['Madagascar Vanilla', 'Tonka Bean', 'Amber Wood', 'Suede'],
    },
    bottleStyle: {
      glassColor: '#8B5A2B',
      liquidColor: '#B47C47',
      capColor: '#583113',
      labelBg: '#F7EEE4',
      labelText: '#583113',
      shape: 'atelier',
    },
    variants: buildVariants('EZ-SWY', 1990, 2490, 115, 120, 125, 38, 32, [9, 15, 6]),
  },
  {
    id: 'prod-5',
    slug: 'baccarat-rouge-540-extrait',
    name: 'Maison Rouge 540 Extrait',
    inspiredBy: 'Inspired by MFK Baccarat Rouge 540 Extrait',
    subtitle: 'Egyptian Jasmine, Grandiflorum Saffron & Ambergris',
    badge: 'Bestseller',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'oriental',
    familyName: 'Oriental',
    gender: 'Unisex',
    rating: 4.97,
    reviewCount: 512,
    isFeatured: false,
    isBestseller: true,
    isLimitedEdition: true,
    isNewArrival: false,
    shortDescription:
      'Crystalline saffron, bitter Moroccan almond, and Grandiflorum jasmine fused with mineral ambergris and cedarwood.',
    story:
      'Born from the alchemy of crystal heated to 540 degrees. Luminous saffron threads and bitter almond wrap around airy Egyptian jasmine before leaving an unforgettable trail of ambergris and freshly cut cedar.',
    longevity: '16+ Hours',
    sillage: 'Room-Filling Trail',
    occasion: ['Red Carpet', 'Signature Luxury', 'All Seasons'],
    notes: {
      top: ['Bitter Moroccan Almond', 'Royal Saffron'],
      heart: ['Egyptian Grandiflorum Jasmine', 'Cedar Heart'],
      base: ['Mineral Ambergris', 'Woody Musk', 'Fir Balsam'],
    },
    bottleStyle: {
      glassColor: '#7A4922',
      liquidColor: '#B67C42',
      capColor: '#B67C42',
      labelBg: '#F7EEE4',
      labelText: '#4F2C10',
      shape: 'atelier',
    },
    variants: buildVariants('EZ-BR540', 2690, 3290, 150, 155, 160, 49, 41, [12, 24, 11]),
  },
  {
    id: 'prod-6',
    slug: 'delina-exclusif-rose',
    name: 'Delina Royal Rose',
    inspiredBy: 'Inspired by Parfums de Marly Delina Exclusif',
    subtitle: 'Turkish Damask Rose, Lychee, Incense & Vanilla',
    badge: 'Popular',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'floral',
    familyName: 'Floral',
    gender: 'Women',
    rating: 4.92,
    reviewCount: 198,
    isFeatured: false,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: true,
    shortDescription:
      'Dewy Turkish rose, juicy lychee, and pear illuminated by mystical incense, velvety vanilla, and cashmere wood.',
    story:
      'A sumptuous floral sculpture. Sparkling pear and lychee introduce an opulent heart of Damask rose petals kissed with a whisper of smoky oud and incense, resting on a bed of soft amber and vanilla.',
    longevity: '12 Hours',
    sillage: 'Radiant & Romantic',
    occasion: ['Weddings & Galas', 'Romantic Evenings', 'Day-to-Night'],
    notes: {
      top: ['Juicy Lychee', 'White Pear', 'Bergamot'],
      heart: ['Turkish Damask Rose', 'Smoky Incense', 'Peony'],
      base: ['Madagascar Vanilla', 'Amber', 'Evernyl', 'Cashmere Wood'],
    },
    bottleStyle: {
      glassColor: '#E8CEB2',
      liquidColor: '#F1D7BA',
      capColor: '#B67C42',
      labelBg: '#4F2C10',
      labelText: '#F7EEE4',
      shape: 'cylinder',
    },
    variants: buildVariants('EZ-DLR', 2190, 2690, 125, 130, 135, 42, 35, [25, 38, 17]),
  },
  {
    id: 'prod-7',
    slug: 'ombre-nomade-oud-reserve',
    name: 'Ombre Nomade Oud Reserve',
    inspiredBy: 'Inspired by Louis Vuitton Ombre Nomade',
    subtitle: 'Assam Oud, Raspberry Tear, Benzoin & Birch Smoke',
    badge: 'Limited',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'oud',
    familyName: 'Oud',
    gender: 'Unisex',
    rating: 4.96,
    reviewCount: 274,
    isFeatured: false,
    isBestseller: false,
    isLimitedEdition: true,
    isNewArrival: false,
    shortDescription:
      'Dark Assam oud wood interlaced with smoky benzoin tears, wild raspberry, and sacred frankincense.',
    story:
      'A hypnotic journey into the desert at dusk. Layered ribbons of dark Assam oud and smoky birch tar are softened by a burst of red raspberry and rose geranium, creating a leather-oud masterpiece produced in numbered small batches.',
    longevity: '16+ Hours',
    sillage: 'Majestic & Intense',
    occasion: ['Collector Edition', 'Winter Nights', 'Royal Occasions'],
    notes: {
      top: ['Wild Raspberry', 'Rose Geranium', 'Saffron'],
      heart: ['Assam Oud Wood', 'Birch Smoke', 'Damask Rose'],
      base: ['Benzoin Tears', 'Sacred Frankincense', 'Amberwood'],
    },
    bottleStyle: {
      glassColor: '#6E3F19',
      liquidColor: '#B47C47',
      capColor: '#583113',
      labelBg: '#F7EEE4',
      labelText: '#583113',
      shape: 'square',
    },
    variants: buildVariants('EZ-ONR', 2790, 3490, 160, 165, 170, 52, 44, [7, 11, 4]),
  },
  {
    id: 'prod-8',
    slug: 'le-labo-santal-33-atelier',
    name: 'Santal 33 Atelier Reserve',
    inspiredBy: 'Inspired by Le Labo Santal 33',
    subtitle: 'Australian Sandalwood, Violet Accord, Papyrus & Leather',
    badge: 'New',
    categorySlug: 'perfumes',
    categoryName: 'Perfumes',
    familySlug: 'woody',
    familyName: 'Woody',
    gender: 'Unisex',
    rating: 4.87,
    reviewCount: 221,
    isFeatured: false,
    isBestseller: false,
    isLimitedEdition: false,
    isNewArrival: true,
    shortDescription:
      'Creamy Australian sandalwood, smoky papyrus, spicy cardamom, iris, and supple leather with effortless modern minimalism.',
    story:
      'An open fire under the desert sky. Spicy cardamom and powdery violet leaf meet dry papyrus and Virginia cedarwood, melting into a second-skin sandalwood and worn-leather signature.',
    longevity: '11 – 13 Hours',
    sillage: 'Moderate to Strong',
    occasion: ['Creative Studios', 'Everyday Luxury', 'All Seasons'],
    notes: {
      top: ['Green Cardamom', 'Violet Accord'],
      heart: ['Florentine Iris', 'Papyrus Wood', 'Ambrox'],
      base: ['Australian Sandalwood', 'Virginia Cedarwood', 'Supple Leather'],
    },
    bottleStyle: {
      glassColor: '#D6B48F',
      liquidColor: '#B67C42',
      capColor: '#4F2C10',
      labelBg: '#F7EEE4',
      labelText: '#4F2C10',
      shape: 'atelier',
    },
    variants: buildVariants('EZ-SN33', 2090, 2490, 120, 125, 130, 40, 33, [30, 44, 20]),
  },
  {
    id: 'prod-9',
    slug: 'royal-tahara-silk-musk-oil',
    name: 'Royal Tahara Silk Musk Oil',
    inspiredBy: 'Traditional Arabian Tahara White Musk',
    subtitle: 'Pure Concentrated Silk Musk & White Lotus',
    badge: 'Bestseller',
    categorySlug: 'musk-oil',
    categoryName: 'Musk Oil',
    familySlug: 'floral',
    familyName: 'Floral',
    gender: 'Unisex',
    rating: 4.96,
    reviewCount: 310,
    isFeatured: true,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'A dense, creamy white musk oil with silky lotus nectar, violet leaf, and clean powdery undertones.',
    story:
      'Inspired by the timeless beauty of Middle Eastern musk rituals. A drop of this thick, non-alcoholic silk attar on pulse points emanates comforting clean elegance that lingers all day.',
    longevity: '18+ Hours',
    sillage: 'Intimate & Sensual',
    occasion: ['Daily Luxury', 'Post-Shower Ritual', 'Meditation'],
    notes: {
      top: ['White Lotus', 'Sweet Violet', 'Clean Lily'],
      heart: ['Creamy Tahara Musk', 'White Rose Petals', 'Powdery Orris'],
      base: ['Velvet Amber', 'Sandalwood Oil', 'Clean Skin Accord'],
    },
    bottleStyle: {
      glassColor: '#F7EEE4',
      liquidColor: '#FFFBF7',
      capColor: '#B47C47',
      labelBg: '#583113',
      labelText: '#F7EEE4',
      shape: 'cylinder',
    },
    variants: buildVariants('EZ-MSK01', 1490, 1890, 85, 90, 95, 29, 24, [40, 60, 25]),
  },
  {
    id: 'prod-10',
    slug: 'white-amber-pure-musk-oil',
    name: 'White Amber Pure Musk Oil',
    inspiredBy: 'Inspired by Pure White Amber Infusion',
    subtitle: 'Golden Ambergris, Cotton Musk & Neroli Bloom',
    badge: 'Popular',
    categorySlug: 'musk-oil',
    categoryName: 'Musk Oil',
    familySlug: 'oriental',
    familyName: 'Oriental',
    gender: 'Unisex',
    rating: 4.91,
    reviewCount: 185,
    isFeatured: false,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: true,
    shortDescription:
      'Luminous botanical ambergris and warm musk oil infused with solar neroli and sweet benzoin.',
    story:
      'Crafted for devotees of warm skin scents. Pure resinous amber droplets melt into Moroccan neroli and soft musk for an intoxicating golden aura.',
    longevity: '16+ Hours',
    sillage: 'Moderate Radiance',
    occasion: ['All Seasons', 'Signature Layering', 'Evenings'],
    notes: {
      top: ['Solar Neroli', 'Mandarin Blossom'],
      heart: ['Golden Ambergris', 'Heliotrope', 'Cashmere'],
      base: ['Bourbon Vanilla', 'White Musk', 'Benzoin Resin'],
    },
    bottleStyle: {
      glassColor: '#E8CEB2',
      liquidColor: '#F1D8BB',
      capColor: '#583113',
      labelBg: '#F7EEE4',
      labelText: '#583113',
      shape: 'square',
    },
    variants: buildVariants('EZ-MSK02', 1590, 1990, 90, 95, 100, 32, 26, [35, 45, 20]),
  },
  {
    id: 'prod-11',
    slug: 'velvet-rose-hydrating-body-mist',
    name: 'Velvet Rose & Peony Body Mist',
    inspiredBy: 'Inspired by Fresh Grasse Rosewater',
    subtitle: 'Dewy Damask Rose, Sparkling Lychee & Pink Peony',
    badge: 'New',
    categorySlug: 'body-mist',
    categoryName: 'Body Mist',
    familySlug: 'floral',
    familyName: 'Floral',
    gender: 'Women',
    rating: 4.89,
    reviewCount: 142,
    isFeatured: true,
    isBestseller: false,
    isLimitedEdition: false,
    isNewArrival: true,
    shortDescription:
      'An ultra-fine hydrating body mist bursting with morning rose petals, ripe lychee, and soothing aloe vera.',
    story:
      'Designed to envelop skin in an airy, moisturized veil of freshness. Enriched with botanical extracts for an instant burst of radiant aroma right after the bath.',
    longevity: '6 – 8 Hours',
    sillage: 'Gentle & Uplifting',
    occasion: ['Daily Refresh', 'Gym & Travel', 'Summer Days'],
    notes: {
      top: ['Sparkling Lychee', 'Italian Bergamot'],
      heart: ['Grasse Centifolia Rose', 'Pink Peony', 'Dewy Violet'],
      base: ['White Musk', 'Blonde Woods', 'Clean Amber'],
    },
    bottleStyle: {
      glassColor: '#F7EEE4',
      liquidColor: '#F1D8BB',
      capColor: '#B47C47',
      labelBg: '#F7EEE4',
      labelText: '#583113',
      shape: 'cylinder',
    },
    variants: buildVariants('EZ-BM01', 1290, 1590, 75, 80, 85, 25, 21, [50, 70, 30]),
  },
  {
    id: 'prod-12',
    slug: 'citrus-coast-hydrating-body-mist',
    name: 'Citrus Coast Mineral Body Mist',
    inspiredBy: 'Inspired by Mediterranean Sea Breeze',
    subtitle: 'Zesty Mandarin, Marine Accord & Cool Bergamot',
    badge: 'Popular',
    categorySlug: 'body-mist',
    categoryName: 'Body Mist',
    familySlug: 'fresh-citrus',
    familyName: 'Fresh & Citrus',
    gender: 'Unisex',
    rating: 4.86,
    reviewCount: 120,
    isFeatured: false,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'A revitalizing wave of Mediterranean citrus, sea salt spray, and refreshing mint designed for all-day energy.',
    story:
      'Captures the brisk sensation of diving into turquoise Amalfi waters. Weightless on skin and infused with cooling marine minerals.',
    longevity: '6 – 8 Hours',
    sillage: 'Fresh & Breezy',
    occasion: ['Morning Workout', 'Beach Days', 'Warm Weather'],
    notes: {
      top: ['Sicilian Mandarin', 'Crisp Bergamot', 'Crushed Mint'],
      heart: ['Marine Salt Accord', 'Orange Blossom', 'Green Tea'],
      base: ['Cedarwood', 'Clean Musk', 'Driftwood'],
    },
    bottleStyle: {
      glassColor: '#EDE6DC',
      liquidColor: '#F7EEE4',
      capColor: '#2B190A',
      labelBg: '#F7EEE4',
      labelText: '#4F2C10',
      shape: 'cylinder',
    },
    variants: buildVariants('EZ-BM02', 1290, 1590, 75, 80, 85, 25, 21, [45, 65, 28]),
  },
  {
    id: 'prod-13',
    slug: 'oud-silk-provitamin-hair-mist',
    name: 'Oud Silk Pro-Vitamin Hair Mist',
    inspiredBy: 'Inspired by Oriental Hair Perfumery',
    subtitle: 'Assam Oud, French Honey, Rosewater & Keratin Complex',
    badge: 'Bestseller',
    categorySlug: 'hair-mist',
    categoryName: 'Hair Mist',
    familySlug: 'oud',
    familyName: 'Oud',
    gender: 'Unisex',
    rating: 4.94,
    reviewCount: 228,
    isFeatured: true,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'Nourishing, alcohol-reduced hair perfume mist infused with Argan oil and silk amino acids that releases fragrance with every head turn.',
    story:
      'Crafted to protect and illuminate hair while imparting a majestic trail of sweet agarwood, wild rose, and liquid honey without weighing down hair texture.',
    longevity: '10 – 12 Hours',
    sillage: 'Subtle Trailing Sillage',
    occasion: ['Evening Styling', 'Special Occasions', 'Daily Radiance'],
    notes: {
      top: ['Sweet Rosewater', 'Wild Honeycomb'],
      heart: ['Assam Agarwood', 'Orris Root', 'Cashmere Fiber'],
      base: ['Smoky Oud Wood', 'Golden Amber', 'Silk Protein'],
    },
    bottleStyle: {
      glassColor: '#6E3F19',
      liquidColor: '#B47C47',
      capColor: '#583113',
      labelBg: '#F1D8BB',
      labelText: '#583113',
      shape: 'atelier',
    },
    variants: buildVariants('EZ-HM01', 1690, 2090, 95, 100, 105, 34, 28, [30, 48, 19]),
  },
  {
    id: 'prod-14',
    slug: 'golden-amber-ambience-air-freshener',
    name: 'Golden Amber Ambience Room Spray',
    inspiredBy: 'Inspired by Heritage Palatial Interiors',
    subtitle: 'Rich Amber, Madagascar Cinnamon & Sandalwood Bark',
    badge: 'Popular',
    categorySlug: 'air-freshener',
    categoryName: 'Air Freshener',
    familySlug: 'oriental',
    familyName: 'Oriental',
    gender: 'Unisex',
    rating: 4.88,
    reviewCount: 167,
    isFeatured: false,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'A fine mist ambience diffuser spray with high oil concentration, purifying and perfuming interior spaces for hours.',
    story:
      'Transform any living space into an opulent sanctuary. A few sprays fill the air with glowing warmth of amber, sweet tonka, and dried clove.',
    longevity: '8 – 10 Hours in Ambience',
    sillage: 'Room Diffusing',
    occasion: ['Living Rooms', 'Executive Offices', 'Hosting Guests'],
    notes: {
      top: ['Cinnamon Bark', 'Sweet Orange Peel'],
      heart: ['Golden Amber', 'Tonka Bean', 'Clove Bud'],
      base: ['Mysore Sandalwood', 'Smoky Vanilla', 'Cedar'],
    },
    bottleStyle: {
      glassColor: '#7A4922',
      liquidColor: '#B67C42',
      capColor: '#2B190A',
      labelBg: '#F7EEE4',
      labelText: '#4F2C10',
      shape: 'noir',
    },
    variants: buildVariants('EZ-AF01', 1390, 1690, 80, 85, 90, 27, 22, [38, 55, 24]),
  },
  {
    id: 'prod-15',
    slug: 'atelier-pocket-travel-spray-set',
    name: 'Atelier Pocket Travel Spray 10ml',
    inspiredBy: 'Curated Travel Atomizer Edition',
    subtitle: 'Leatherette Case + 3 Refillable Fragrance Vials',
    badge: 'Limited',
    categorySlug: 'travel-spray',
    categoryName: 'Travel Spray',
    familySlug: 'woody',
    familyName: 'Woody',
    gender: 'Unisex',
    rating: 4.95,
    reviewCount: 204,
    isFeatured: true,
    isBestseller: false,
    isLimitedEdition: true,
    isNewArrival: true,
    shortDescription:
      'Sleek magnetic travel atomizer enveloped in espresso vegan leather, engineered for leak-proof airline cabins and evening clutches.',
    story:
      'Never travel without your signature aroma. Designed with precision pump atomizers and TSA-approved dimensions, delivering over 150 sprays per capsule.',
    longevity: '12+ Hours (Refillable EDP)',
    sillage: 'Commanding',
    occasion: ['Flight & Commute', 'Executive Handbag', 'Weekend Getaway'],
    notes: {
      top: ['Cardamom', 'Bergamot Zest'],
      heart: ['Atlas Cedarwood', 'Smoky Vetiver'],
      base: ['Sandalwood', 'White Amber', 'Clean Musk'],
    },
    bottleStyle: {
      glassColor: '#583113',
      liquidColor: '#B47C47',
      capColor: '#B47C47',
      labelBg: '#F1D8BB',
      labelText: '#583113',
      shape: 'atelier',
    },
    variants: buildVariants('EZ-TS01', 1790, 2190, 105, 110, 115, 35, 29, [28, 42, 16]),
  },
  {
    id: 'prod-16',
    slug: 'royal-cambodi-muattar-bukhoor',
    name: 'Royal Cambodi Muattar Bukhoor',
    inspiredBy: 'Traditional Arabian Royal Majlis Bukhoor',
    subtitle: 'Aged Agarwood Chips, Saffron Oil & Taif Rose Attar',
    badge: 'Bestseller',
    categorySlug: 'bukhoor',
    categoryName: 'Bukhoor',
    familySlug: 'oud',
    familyName: 'Oud',
    gender: 'Unisex',
    rating: 4.98,
    reviewCount: 388,
    isFeatured: true,
    isBestseller: true,
    isLimitedEdition: false,
    isNewArrival: false,
    shortDescription:
      'Natural wild agarwood chips slow-soaked in pure Taif rose attar, saffron oil, and royal amber, releasing therapeutic fragrant clouds when warmed.',
    story:
      'The pinnacle of Gulf hospitality. Slow-burned on charcoal or electric mabkhara burners, this sacred bukhoor leaves fabrics, rooms, and hair saturated with noble agarwood aroma.',
    longevity: '24+ Hours on Linens',
    sillage: 'Palatial Smoke Trail',
    occasion: ['Friday Gatherings', 'Weddings', 'Spiritual Meditations'],
    notes: {
      top: ['Taif Rose Attar', 'Kashmiri Saffron'],
      heart: ['Cambodian Agarwood Chips', 'Frankincense Resin'],
      base: ['Smoky Birch Tar', 'Black Musk', 'Ambergris Tear'],
    },
    bottleStyle: {
      glassColor: '#3F220C',
      liquidColor: '#583113',
      capColor: '#B47C47',
      labelBg: '#F7EEE4',
      labelText: '#583113',
      shape: 'square',
    },
    variants: buildVariants('EZ-BKH01', 2290, 2790, 130, 135, 140, 44, 36, [20, 35, 15]),
  },
];

export function formatCountryPrice(
  amount: number,
  country: CountryConfig,
): string {
  if (country.code === 'IN') {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  if (country.code === 'US' || country.code === 'GB') {
    return `${country.symbol}${amount.toLocaleString('en-US')}`;
  }
  return `${country.symbol}${amount.toLocaleString('en-US')}`;
}

export function getProductBySlug(slug: string): PerfumeProduct | undefined {
  return PERFUME_CATALOG.find((p) => p.slug === slug);
}

export function getFamilyBySlug(slug: string): FragranceFamily | undefined {
  return FRAGRANCE_FAMILIES.find((f) => f.slug === slug);
}

export function getCategoryBySlug(slug: string): ProductCategory | undefined {
  return PRODUCT_CATEGORIES.find((c) => c.slug === slug);
}

export interface ApiProductPayload {
  id: string;
  slug: string;
  name: string;
  inspiredBy: string;
  subtitle?: string | null;
  shortDescription?: string | null;
  story?: string | null;
  gender?: 'MEN' | 'WOMEN' | 'UNISEX' | string;
  badge?: string | null;
  rating?: number | string | null;
  reviewCount?: number | null;
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isLimitedEdition?: boolean;
  longevity?: string | null;
  sillage?: string | null;
  occasions?: string[];
  topNotes?: string[];
  heartNotes?: string[];
  baseNotes?: string[];
  category?: { slug: string; name: string } | null;
  images?: Array<{ url: string; altText?: string | null; isPrimary?: boolean }>;
  variants?: Array<{
    id: string;
    sku: string;
    sizeLabel: string;
    concentration?: string;
    inventory?: { stockOnHand?: number } | null;
    countryPrices?: Array<{
      amount: string | number;
      compareAtAmount?: string | number | null;
      currencyCode: string;
      country?: { code: string } | null;
    }>;
  }>;
}

const DEFAULT_BOTTLE_STYLE: PerfumeProduct['bottleStyle'] = {
  glassColor: '#F3DFC6',
  liquidColor: '#C8925A',
  capColor: '#583113',
  labelBg: '#FBF5EE',
  labelText: '#583113',
  shape: 'square',
};

function mapApiBadge(badge?: string | null): ProductBadge | undefined {
  if (!badge) return undefined;
  const upper = badge.toUpperCase();
  if (upper === 'BESTSELLER') return 'Bestseller';
  if (upper === 'NEW') return 'New';
  if (upper === 'POPULAR') return 'Popular';
  if (upper === 'LIMITED') return 'Limited';
  return undefined;
}

export function mapApiProductToPerfumeProduct(row: ApiProductPayload): PerfumeProduct {
  const genderNormalized: 'Men' | 'Women' | 'Unisex' =
    row.gender === 'MEN' ? 'Men' : row.gender === 'WOMEN' ? 'Women' : 'Unisex';

  const mappedVariants: ProductVariant[] =
    row.variants && row.variants.length > 0
      ? row.variants.map((v) => {
          const prices = {} as ProductVariant['prices'];
          const inrMatch = v.countryPrices?.find(
            (cp) => cp.country?.code === 'IN' || cp.currencyCode === 'INR',
          );
          for (const c of SUPPORTED_COUNTRIES) {
            const match = v.countryPrices?.find(
              (cp) => cp.country?.code === c.code || cp.currencyCode === c.currency,
            );
            const fallbackAmount = inrMatch ? Number(inrMatch.amount) : 0;
            prices[c.code] = {
              amount: match ? Number(match.amount) : fallbackAmount,
              compareAtAmount: match?.compareAtAmount
                ? Number(match.compareAtAmount)
                : undefined,
              currency: c.currency,
            };
          }
          return {
            id: v.id,
            sku: v.sku,
            size: (v.sizeLabel as VariantSize) || '50ml',
            concentration:
              v.concentration === 'EXTRAIT_DE_PARFUM'
                ? 'Extrait de Parfum'
                : 'Eau de Parfum',
            stock: v.inventory?.stockOnHand ?? 0,
            prices,
          };
        })
      : [];

  const imageUrls = (row.images ?? [])
    .map((img) => img.url?.trim())
    .filter((u): u is string => Boolean(u));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    inspiredBy: row.inspiredBy ?? '',
    subtitle: row.subtitle ?? '',
    badge: mapApiBadge(row.badge),
    imageUrl: imageUrls[0] ?? null,
    images: imageUrls,
    categorySlug: row.category?.slug ?? undefined,
    categoryName: row.category?.name ?? undefined,
    familySlug: row.category?.slug ?? 'perfumes',
    familyName: row.category?.name ?? 'Signature',
    gender: genderNormalized,
    rating: row.rating ? Number(row.rating) : 0,
    reviewCount: row.reviewCount ?? 0,
    isFeatured: row.isFeatured ?? false,
    isBestseller: row.isBestseller ?? false,
    isLimitedEdition: row.isLimitedEdition ?? false,
    isNewArrival: row.isNewArrival ?? false,
    shortDescription: row.shortDescription ?? '',
    story: row.story ?? row.shortDescription ?? '',
    longevity: row.longevity ?? '12+ Hours',
    sillage: row.sillage ?? 'Strong',
    occasion: row.occasions?.length ? row.occasions : [],
    notes: {
      top: row.topNotes ?? [],
      heart: row.heartNotes ?? [],
      base: row.baseNotes ?? [],
    },
    bottleStyle: DEFAULT_BOTTLE_STYLE,
    variants: mappedVariants,
  };
}
