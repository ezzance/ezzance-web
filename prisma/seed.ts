import 'dotenv/config';
import { createHash } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  GenderTarget,
  InventoryTransactionType,
  PaymentGateway,
  PerfumeConcentration,
  PrismaClient,
  ProductBadge,
} from '../apps/api/src/generated/prisma/client.js';

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    'ERROR: DATABASE_URL or DIRECT_URL is empty in .env. Please paste your Neon PostgreSQL connection strings in .env first.',
  );
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

function demoPasswordHash(plain: string): string {
  // Deterministic SHA-256 hash placeholder for seed accounts (AuthModule upgrades/uses Argon2)
  return `sha256:${createHash('sha256').update(plain).digest('hex')}`;
}

async function main() {
  console.log('Seeding Ezzance Perfume Fragrance database...');

  // 1. Permissions & Roles
  const permissionsData = [
    { code: 'products.read', module: 'products', description: 'View products and variants' },
    { code: 'products.write', module: 'products', description: 'Create and update products' },
    { code: 'categories.manage', module: 'categories', description: 'Manage fragrance families' },
    { code: 'pricing.manage', module: 'pricing', description: 'Configure country-wise selling prices' },
    { code: 'inventory.manage', module: 'inventory', description: 'Adjust variant stock ledger' },
    { code: 'orders.manage', module: 'orders', description: 'View and update order lifecycle' },
    { code: 'payments.manage', module: 'payments', description: 'Inspect payments and trigger refunds' },
    { code: 'customers.manage', module: 'customers', description: 'View and manage customer profiles' },
    { code: 'cms.manage', module: 'cms', description: 'Manage homepage banners and CMS pages' },
    { code: 'analytics.read', module: 'analytics', description: 'View revenue and sales analytics' },
    { code: 'settings.manage', module: 'settings', description: 'Manage store settings and admin users' },
  ];

  for (const perm of permissionsData) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: perm,
      create: perm,
    });
  }

  const allPermissions = await prisma.permission.findMany();

  const rolesData = [
    {
      code: 'SUPER_ADMIN',
      name: 'Super Administrator',
      description: 'Full control over all store modules, multi-country pricing, payments, and users',
      isSystem: true,
    },
    {
      code: 'CATALOG_ADMIN',
      name: 'Catalog & Pricing Manager',
      description: 'Manages fragrances, variants, categories, country pricing, and banners',
      isSystem: true,
    },
    {
      code: 'OPERATIONS_ADMIN',
      name: 'Fulfillment & Operations Lead',
      description: 'Manages orders, shipments, and inventory stock adjustments',
      isSystem: true,
    },
    {
      code: 'CUSTOMER',
      name: 'Registered Customer',
      description: 'Customer storefront account holder',
      isSystem: true,
    },
  ];

  for (const r of rolesData) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: r,
      create: r,
    });
  }

  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { code: 'SUPER_ADMIN' } });
  const customerRole = await prisma.role.findUniqueOrThrow({ where: { code: 'CUSTOMER' } });

  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: perm.id,
        },
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: perm.id,
      },
    });
  }

  // 2. Currencies & Countries
  const currenciesData = [
    { code: 'INR', name: 'Indian Rupee', symbol: '₹', decimalDigits: 2 },
    { code: 'AED', name: 'UAE Dirham', symbol: 'AED ', decimalDigits: 2 },
    { code: 'QAR', name: 'Qatari Riyal', symbol: 'QAR ', decimalDigits: 2 },
    { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR ', decimalDigits: 2 },
    { code: 'USD', name: 'US Dollar', symbol: '$', decimalDigits: 2 },
    { code: 'GBP', name: 'British Pound', symbol: '£', decimalDigits: 2 },
  ];

  const currencyMap = new Map<string, string>();
  for (const cur of currenciesData) {
    const saved = await prisma.currency.upsert({
      where: { code: cur.code },
      update: cur,
      create: cur,
    });
    currencyMap.set(cur.code, saved.id);
  }

  const countriesData = [
    {
      code: 'IN',
      name: 'India',
      flagEmoji: '🇮🇳',
      currencyCode: 'INR',
      paymentGateway: PaymentGateway.RAZORPAY,
      freeShippingThreshold: 1999,
      standardShippingFee: 99,
      taxRatePercent: 18,
      isDefault: true,
      sortOrder: 1,
    },
    {
      code: 'AE',
      name: 'United Arab Emirates',
      flagEmoji: '🇦🇪',
      currencyCode: 'AED',
      paymentGateway: PaymentGateway.STRIPE,
      freeShippingThreshold: 250,
      standardShippingFee: 20,
      taxRatePercent: 5,
      isDefault: false,
      sortOrder: 2,
    },
    {
      code: 'QA',
      name: 'Qatar',
      flagEmoji: '🇶🇦',
      currencyCode: 'QAR',
      paymentGateway: PaymentGateway.STRIPE,
      freeShippingThreshold: 260,
      standardShippingFee: 25,
      taxRatePercent: 0,
      isDefault: false,
      sortOrder: 3,
    },
    {
      code: 'SA',
      name: 'Saudi Arabia',
      flagEmoji: '🇸🇦',
      currencyCode: 'SAR',
      paymentGateway: PaymentGateway.STRIPE,
      freeShippingThreshold: 280,
      standardShippingFee: 25,
      taxRatePercent: 15,
      isDefault: false,
      sortOrder: 4,
    },
    {
      code: 'US',
      name: 'United States',
      flagEmoji: '🇺🇸',
      currencyCode: 'USD',
      paymentGateway: PaymentGateway.STRIPE,
      freeShippingThreshold: 85,
      standardShippingFee: 9,
      taxRatePercent: 0,
      isDefault: false,
      sortOrder: 5,
    },
    {
      code: 'GB',
      name: 'United Kingdom',
      flagEmoji: '🇬🇧',
      currencyCode: 'GBP',
      paymentGateway: PaymentGateway.STRIPE,
      freeShippingThreshold: 70,
      standardShippingFee: 7,
      taxRatePercent: 20,
      isDefault: false,
      sortOrder: 6,
    },
  ];

  const countryMap = new Map<string, { id: string; currencyId: string; currencyCode: string }>();
  for (const c of countriesData) {
    const currencyId = currencyMap.get(c.currencyCode)!;
    const saved = await prisma.country.upsert({
      where: { code: c.code },
      update: { ...c, currencyId },
      create: { ...c, currencyId },
    });
    countryMap.set(c.code, { id: saved.id, currencyId, currencyCode: c.currencyCode });
  }

  // 3. Admin User & Demo Customer
  const adminUser = await prisma.user.upsert({
    where: { email: 'director@ezzance.com' },
    update: {},
    create: {
      email: 'director@ezzance.com',
      passwordHash: demoPasswordHash('EzzanceAdmin@2026'),
      firstName: 'Ezzance',
      lastName: 'Director',
      phone: '+91 98765 43210',
      roleId: superAdminRole.id,
    },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: 'aarav.mehta@example.com' },
    update: {},
    create: {
      email: 'aarav.mehta@example.com',
      passwordHash: demoPasswordHash('Customer@2026'),
      firstName: 'Aarav',
      lastName: 'Mehta',
      phone: '+91 98765 43210',
      roleId: customerRole.id,
    },
  });

  await prisma.customer.upsert({
    where: { email: 'aarav.mehta@example.com' },
    update: {},
    create: {
      userId: customerUser.id,
      email: customerUser.email,
      firstName: customerUser.firstName,
      lastName: customerUser.lastName,
      phone: customerUser.phone,
      preferredCountryId: countryMap.get('IN')!.id,
      isMarketingOptIn: true,
    },
  });

  // 4. Fragrance Family Categories
  const categoriesData = [
    {
      slug: 'fresh-citrus',
      name: 'Fresh & Citrus',
      shortName: 'Fresh',
      tagline: 'Crisp bergamot, marine breeze & alpine streams',
      description:
        'Sun-drenched Mediterranean citrus, sparkling neroli, and cool mountain air crafted for effortless daytime sophistication.',
      notesPreview: ['Calabrian Bergamot', 'Green Mandarin', 'Alpine Musk', 'Sea Salt'],
      sortOrder: 1,
    },
    {
      slug: 'floral',
      name: 'Floral',
      shortName: 'Floral',
      tagline: 'Velvet damascan rose, white jasmine & iris',
      description:
        'Luminous bouquets of Grasse jasmine, velvety tuberose, and powdery iris wrapped in warm cashmere woods.',
      notesPreview: ['Grasse Jasmine', 'Damask Rose', 'White Peony', 'Cashmere Musk'],
      sortOrder: 2,
    },
    {
      slug: 'woody',
      name: 'Woody',
      shortName: 'Woody',
      tagline: 'Aged sandalwood, atlas cedar & smoky vetiver',
      description:
        'Architectural compositions of Mysore sandalwood, dry cedarwood, and earthy Haitian vetiver with commanding presence.',
      notesPreview: ['Mysore Sandalwood', 'Atlas Cedar', 'Haitian Vetiver', 'Cardamom'],
      sortOrder: 3,
    },
    {
      slug: 'oud',
      name: 'Oud',
      shortName: 'Oud',
      tagline: 'Rare agarwood, royal saffron & smoky incense',
      description:
        'Opulent Middle Eastern agarwood infused with royal saffron, dark rose, and resinous labdanum for unforgettable nights.',
      notesPreview: ['Cambodian Oud', 'Royal Saffron', 'Smoky Incense', 'Leather'],
      sortOrder: 4,
    },
    {
      slug: 'oriental',
      name: 'Oriental',
      shortName: 'Oriental',
      tagline: 'Golden amber, Madagascar vanilla & roasted tonka',
      description:
        'Sensual elixirs of molten amber, spiced cinnamon, roasted tonka bean, and bourbon vanilla with 14+ hour longevity.',
      notesPreview: ['Golden Amber', 'Madagascar Vanilla', 'Tonka Bean', 'Cinnamon Bark'],
      sortOrder: 5,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, saved.id);
  }

  // 5. Products, 30ml / 50ml / 100ml Variants, Multi-Country Prices & Inventory
  const productsData = [
    {
      slug: 'creed-silver-mountain-water',
      name: 'Creed Silver Mountain Water',
      inspiredBy: 'Inspired by Creed Silver Mountain Water',
      subtitle: 'Alpine Citrus & Crisp Green Tea',
      categorySlug: 'fresh-citrus',
      gender: GenderTarget.UNISEX,
      badge: ProductBadge.BESTSELLER,
      shortDescription:
        'Bracing alpine streams, sparkling bergamot, green tea leaf, and blackcurrant over luminous white musk.',
      story:
        'Crafted to evoke crisp snow-melt streams rushing through the Swiss Alps. Opening with radiant bergamot and mandarin, it unfolds into an aromatic heart of green tea and blackcurrant bud before settling on a mineral sandalwood and white musk base.',
      topNotes: ['Calabrian Bergamot', 'Sicilian Mandarin', 'Neroli'],
      heartNotes: ['Alpine Green Tea', 'Blackcurrant Bud', 'Ozonic Accord'],
      baseNotes: ['Sandalwood', 'White Musk', 'Galbanum', 'Petitgrain'],
      longevity: '10 – 12 Hours',
      sillage: 'Moderate to Strong',
      occasions: ['Daytime Signature', 'Office & Executive', 'Summer Evenings'],
      rating: 4.9,
      reviewCount: 342,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: false,
      isLimitedEdition: false,
      skuPrefix: 'EZ-SMW',
      basePrices50ml: { IN: 1990, IN_COMPARE: 2490, AE: 115, QA: 120, SA: 125, US: 38, GB: 32 },
      stocks: [34, 52, 21] as [number, number, number],
    },
    {
      slug: 'dior-sauvage-elixir',
      name: 'Dior Sauvage Elixir',
      inspiredBy: 'Inspired by Dior Sauvage Elixir',
      subtitle: 'Spiced Grapefruit, Organic Lavender & Rich Woods',
      categorySlug: 'woody',
      gender: GenderTarget.MEN,
      badge: ProductBadge.NEW,
      shortDescription:
        'An extraordinarily concentrated elixir balancing vibrant cinnamon, nutmeg, and cardamom with bespoke lavender and dark licorice woods.',
      story:
        'A nocturnal concentration that pushes freshness into dark territory. Zesty grapefruit collides with warm winter spices before melting into Nyons lavender and a deep, resinous base of Haitian vetiver and amber.',
      topNotes: ['Ceylon Cinnamon', 'Nutmeg', 'Cardamom', 'Pink Grapefruit'],
      heartNotes: ['Fine Lavender Essence', 'Clary Sage'],
      baseNotes: ['Licorice', 'Sandalwood', 'Golden Amber', 'Patchouli', 'Haitian Vetiver'],
      longevity: '14+ Hours',
      sillage: 'Commanding Projection',
      occasions: ['Evening Wear', 'Formal Events', 'Signature Night Out'],
      rating: 4.9,
      reviewCount: 289,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: true,
      isLimitedEdition: false,
      skuPrefix: 'EZ-SVE',
      basePrices50ml: { IN: 1990, IN_COMPARE: 2390, AE: 115, QA: 120, SA: 125, US: 38, GB: 32 },
      stocks: [22, 40, 18] as [number, number, number],
    },
    {
      slug: 'tom-ford-oud-wood',
      name: 'Tom Ford Oud Wood',
      inspiredBy: 'Inspired by Tom Ford Private Blend Oud Wood',
      subtitle: 'Rare Agarwood, Rosewood & Cardamom',
      categorySlug: 'oud',
      gender: GenderTarget.UNISEX,
      badge: ProductBadge.POPULAR,
      shortDescription:
        'Smoky rare oud wood, Brazilian rosewood, and eastern spices wrapped in creamy sandalwood, tonka bean, and sensual amber.',
      story:
        'One of the rarest and most precious ingredients in a perfumer’s arsenal, agarwood is burned in the incense-filled temples of Bhutan. Paired with exotic rosewood, cardamom, and Sichuan pepper, it creates meditative warmth and unmistakable luxury.',
      topNotes: ['Brazilian Rosewood', 'Cardamom', 'Sichuan Pepper'],
      heartNotes: ['Rare Agarwood (Oud)', 'Mysore Sandalwood', 'Vetiver'],
      baseNotes: ['Tonka Bean', 'Vanilla Bean', 'Warm Amber'],
      longevity: '12 – 14 Hours',
      sillage: 'Strong & Refined',
      occasions: ['Luxury Gatherings', 'Black Tie', 'Autumn & Winter'],
      rating: 4.95,
      reviewCount: 418,
      isFeatured: true,
      isBestseller: true,
      isNewArrival: false,
      isLimitedEdition: false,
      skuPrefix: 'EZ-TFOW',
      basePrices50ml: { IN: 2490, IN_COMPARE: 2990, AE: 140, QA: 145, SA: 150, US: 46, GB: 38 },
      stocks: [18, 30, 14] as [number, number, number],
    },
    {
      slug: 'armani-stronger-with-you',
      name: 'Armani Stronger With You',
      inspiredBy: 'Inspired by Emporio Armani Stronger With You Intensely',
      subtitle: 'Glazed Chestnut, Roasted Vanilla & Amber Wood',
      categorySlug: 'oriental',
      gender: GenderTarget.MEN,
      badge: ProductBadge.LIMITED,
      shortDescription:
        'Addictive pink pepper, caramelized chestnut, cinnamon, and suede accord layered over Madagascar vanilla and amber.',
      story:
        'Warm, magnetic, and deeply enveloping. Spicy pink pepper and juniper open into an aromatic heart of lavender and sage, anchored by a signature sugar-coated chestnut, toffee, and bourbon vanilla dry-down.',
      topNotes: ['Pink Pepper', 'Juniper Berry', 'Violet Leaf'],
      heartNotes: ['Toffee Cinnamon', 'Glazed Chestnut', 'Lavender', 'Sage'],
      baseNotes: ['Madagascar Vanilla', 'Tonka Bean', 'Amber Wood', 'Suede'],
      longevity: '12+ Hours',
      sillage: 'Strong & Enveloping',
      occasions: ['Date Night', 'Celebrations', 'Cool Evenings'],
      rating: 4.88,
      reviewCount: 256,
      isFeatured: true,
      isBestseller: false,
      isNewArrival: false,
      isLimitedEdition: true,
      skuPrefix: 'EZ-SWY',
      basePrices50ml: { IN: 1990, IN_COMPARE: 2490, AE: 115, QA: 120, SA: 125, US: 38, GB: 32 },
      stocks: [9, 15, 6] as [number, number, number],
    },
  ];

  for (const p of productsData) {
    const categoryId = categoryMap.get(p.categorySlug)!;
    const savedProduct = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        categoryId,
        name: p.name,
        inspiredBy: p.inspiredBy,
        subtitle: p.subtitle,
        shortDescription: p.shortDescription,
        story: p.story,
        gender: p.gender,
        badge: p.badge,
        topNotes: p.topNotes,
        heartNotes: p.heartNotes,
        baseNotes: p.baseNotes,
        longevity: p.longevity,
        sillage: p.sillage,
        occasions: p.occasions,
        rating: p.rating,
        reviewCount: p.reviewCount,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNewArrival: p.isNewArrival,
        isLimitedEdition: p.isLimitedEdition,
      },
      create: {
        categoryId,
        slug: p.slug,
        name: p.name,
        inspiredBy: p.inspiredBy,
        subtitle: p.subtitle,
        shortDescription: p.shortDescription,
        story: p.story,
        gender: p.gender,
        badge: p.badge,
        topNotes: p.topNotes,
        heartNotes: p.heartNotes,
        baseNotes: p.baseNotes,
        longevity: p.longevity,
        sillage: p.sillage,
        occasions: p.occasions,
        rating: p.rating,
        reviewCount: p.reviewCount,
        isFeatured: p.isFeatured,
        isBestseller: p.isBestseller,
        isNewArrival: p.isNewArrival,
        isLimitedEdition: p.isLimitedEdition,
      },
    });

    const variantSpecs = [
      {
        sizeLabel: '30ml',
        volumeMl: 30,
        sku: `${p.skuPrefix}-30ML`,
        concentration: PerfumeConcentration.EAU_DE_PARFUM,
        factor: 0.72,
        isDefault: false,
        sortOrder: 1,
        stock: p.stocks[0],
      },
      {
        sizeLabel: '50ml',
        volumeMl: 50,
        sku: `${p.skuPrefix}-50ML`,
        concentration: PerfumeConcentration.EAU_DE_PARFUM,
        factor: 1.0,
        isDefault: true,
        sortOrder: 2,
        stock: p.stocks[1],
      },
      {
        sizeLabel: '100ml',
        volumeMl: 100,
        sku: `${p.skuPrefix}-100ML`,
        concentration: PerfumeConcentration.EXTRAIT_DE_PARFUM,
        factor: 1.45,
        isDefault: false,
        sortOrder: 3,
        stock: p.stocks[2],
      },
    ];

    for (const vSpec of variantSpecs) {
      const savedVariant = await prisma.productVariant.upsert({
        where: { sku: vSpec.sku },
        update: {
          productId: savedProduct.id,
          sizeLabel: vSpec.sizeLabel,
          volumeMl: vSpec.volumeMl,
          concentration: vSpec.concentration,
          isDefault: vSpec.isDefault,
          sortOrder: vSpec.sortOrder,
        },
        create: {
          productId: savedProduct.id,
          sku: vSpec.sku,
          sizeLabel: vSpec.sizeLabel,
          volumeMl: vSpec.volumeMl,
          concentration: vSpec.concentration,
          isDefault: vSpec.isDefault,
          sortOrder: vSpec.sortOrder,
        },
      });

      // Upsert Inventory & Initial Stock Transaction
      const existingInv = await prisma.inventory.findUnique({
        where: { variantId: savedVariant.id },
      });

      if (!existingInv) {
        const inv = await prisma.inventory.create({
          data: {
            variantId: savedVariant.id,
            stockOnHand: vSpec.stock,
            reservedQuantity: 0,
            lowStockThreshold: 15,
          },
        });
        await prisma.inventoryTransaction.create({
          data: {
            inventoryId: inv.id,
            type: InventoryTransactionType.INITIAL_STOCK,
            quantityDelta: vSpec.stock,
            balanceAfter: vSpec.stock,
            referenceType: 'SEED',
            note: `Initial stock for ${vSpec.sku}`,
            performedById: adminUser.id,
          },
        });
      }

      // Upsert Country-Specific Selling Prices
      const countryCodes = ['IN', 'AE', 'QA', 'SA', 'US', 'GB'] as const;
      for (const code of countryCodes) {
        const countryInfo = countryMap.get(code)!;
        const base50 = p.basePrices50ml[code];
        const amount = Math.round(base50 * vSpec.factor);
        const compareAtAmount =
          code === 'IN' && p.basePrices50ml.IN_COMPARE
            ? Math.round(p.basePrices50ml.IN_COMPARE * vSpec.factor)
            : null;

        await prisma.countryPrice.upsert({
          where: {
            variantId_countryId: {
              variantId: savedVariant.id,
              countryId: countryInfo.id,
            },
          },
          update: {
            currencyId: countryInfo.currencyId,
            currencyCode: countryInfo.currencyCode,
            amount,
            compareAtAmount,
          },
          create: {
            variantId: savedVariant.id,
            countryId: countryInfo.id,
            currencyId: countryInfo.currencyId,
            currencyCode: countryInfo.currencyCode,
            amount,
            compareAtAmount,
          },
        });
      }
    }
  }

  // 6. Homepage Banners, CMS Pages & Store Settings
  await prisma.storeSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      storeName: 'Ezzance Perfume Fragrance',
      tagline: 'Sculpting Scents Inspired by Icons',
      supportEmail: 'concierge@ezzance.com',
      supportPhoneIndia: '+91 98765 43210',
      supportPhoneGcc: '+971 50 123 4567',
      defaultCountryCode: 'IN',
      defaultCurrencyCode: 'INR',
    },
  });

  await prisma.cMSPage.upsert({
    where: { slug: 'about' },
    update: {},
    create: {
      slug: 'about',
      eyebrow: 'The Ezzance Signature Atelier',
      title: 'Sculpting Accessible Luxury Inspired by the World’s Greatest Icons',
      excerpt: '25%–30% Extrait oil concentrations aged for 45 days in temperature-controlled vaults.',
      bodyMarkdown:
        'Ezzance Perfume Fragrance crafts high-oil inspired fragrances using botanicals sourced from Grasse, Calabria, Mysore, and Assam.',
      isPublished: true,
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
