export interface AdminProductRow {
  id: string;
  name: string;
  inspiredBy: string;
  category: string;
  gender: 'Men' | 'Women' | 'Unisex';
  status: 'Active' | 'Limited Batch' | 'Draft';
  variants: Array<{
    sku: string;
    size: '30ml' | '50ml' | '100ml';
    concentration: 'Eau de Parfum' | 'Extrait de Parfum';
    stock: number;
    inr: number;
    aed: number;
    qar: number;
    usd: number;
  }>;
}

export const ADMIN_PRODUCTS: AdminProductRow[] = [
  {
    id: 'prod-1',
    name: 'Creed Silver Mountain Water',
    inspiredBy: 'Creed Silver Mountain Water',
    category: 'Fresh & Citrus',
    gender: 'Unisex',
    status: 'Active',
    variants: [
      { sku: 'EZ-SMW-30ML', size: '30ml', concentration: 'Eau de Parfum', stock: 34, inr: 1433, aed: 86, qar: 90, usd: 29 },
      { sku: 'EZ-SMW-50ML', size: '50ml', concentration: 'Eau de Parfum', stock: 52, inr: 1990, aed: 115, qar: 120, usd: 38 },
      { sku: 'EZ-SMW-100ML', size: '100ml', concentration: 'Extrait de Parfum', stock: 21, inr: 2886, aed: 167, qar: 174, usd: 55 },
    ],
  },
  {
    id: 'prod-2',
    name: 'Dior Sauvage Elixir',
    inspiredBy: 'Dior Sauvage Elixir',
    category: 'Woody',
    gender: 'Men',
    status: 'Active',
    variants: [
      { sku: 'EZ-SVE-30ML', size: '30ml', concentration: 'Eau de Parfum', stock: 22, inr: 1433, aed: 86, qar: 90, usd: 29 },
      { sku: 'EZ-SVE-50ML', size: '50ml', concentration: 'Eau de Parfum', stock: 40, inr: 1990, aed: 115, qar: 120, usd: 38 },
      { sku: 'EZ-SVE-100ML', size: '100ml', concentration: 'Extrait de Parfum', stock: 18, inr: 2886, aed: 167, qar: 174, usd: 55 },
    ],
  },
  {
    id: 'prod-3',
    name: 'Tom Ford Oud Wood',
    inspiredBy: 'Tom Ford Private Blend Oud Wood',
    category: 'Oud',
    gender: 'Unisex',
    status: 'Active',
    variants: [
      { sku: 'EZ-TFOW-30ML', size: '30ml', concentration: 'Eau de Parfum', stock: 18, inr: 1793, aed: 105, qar: 109, usd: 35 },
      { sku: 'EZ-TFOW-50ML', size: '50ml', concentration: 'Eau de Parfum', stock: 30, inr: 2490, aed: 140, qar: 145, usd: 46 },
      { sku: 'EZ-TFOW-100ML', size: '100ml', concentration: 'Extrait de Parfum', stock: 14, inr: 3611, aed: 203, qar: 210, usd: 67 },
    ],
  },
  {
    id: 'prod-4',
    name: 'Armani Stronger With You',
    inspiredBy: 'Emporio Armani Stronger With You Intensely',
    category: 'Oriental',
    gender: 'Men',
    status: 'Limited Batch',
    variants: [
      { sku: 'EZ-SWY-30ML', size: '30ml', concentration: 'Eau de Parfum', stock: 9, inr: 1433, aed: 86, qar: 90, usd: 29 },
      { sku: 'EZ-SWY-50ML', size: '50ml', concentration: 'Eau de Parfum', stock: 15, inr: 1990, aed: 115, qar: 120, usd: 38 },
      { sku: 'EZ-SWY-100ML', size: '100ml', concentration: 'Extrait de Parfum', stock: 6, inr: 2886, aed: 167, qar: 174, usd: 55 },
    ],
  },
  {
    id: 'prod-5',
    name: 'Maison Rouge 540 Extrait',
    inspiredBy: 'MFK Baccarat Rouge 540 Extrait',
    category: 'Oriental',
    gender: 'Unisex',
    status: 'Limited Batch',
    variants: [
      { sku: 'EZ-BR540-30ML', size: '30ml', concentration: 'Eau de Parfum', stock: 12, inr: 1937, aed: 113, qar: 116, usd: 37 },
      { sku: 'EZ-BR540-50ML', size: '50ml', concentration: 'Eau de Parfum', stock: 24, inr: 2690, aed: 150, qar: 155, usd: 49 },
      { sku: 'EZ-BR540-100ML', size: '100ml', concentration: 'Extrait de Parfum', stock: 11, inr: 3901, aed: 218, qar: 225, usd: 71 },
    ],
  },
  {
    id: 'prod-6',
    name: 'Delina Royal Rose',
    inspiredBy: 'Parfums de Marly Delina Exclusif',
    category: 'Floral',
    gender: 'Women',
    status: 'Active',
    variants: [
      { sku: 'EZ-DLR-30ML', size: '30ml', concentration: 'Eau de Parfum', stock: 25, inr: 1577, aed: 94, qar: 98, usd: 32 },
      { sku: 'EZ-DLR-50ML', size: '50ml', concentration: 'Eau de Parfum', stock: 38, inr: 2190, aed: 125, qar: 130, usd: 42 },
      { sku: 'EZ-DLR-100ML', size: '100ml', concentration: 'Extrait de Parfum', stock: 17, inr: 3176, aed: 181, qar: 189, usd: 61 },
    ],
  },
];

export const ADMIN_ORDERS = [
  {
    id: 'EZ-2026-1042',
    customer: 'Aarav Mehta',
    email: 'aarav.mehta@example.com',
    country: 'India',
    currency: 'INR',
    amount: '₹4,480',
    gateway: 'RAZORPAY',
    paymentStatus: 'PAID',
    orderStatus: 'SHIPPED',
    date: '2026-11-21',
  },
  {
    id: 'EZ-2026-1041',
    customer: 'Fatima Al-Mansoor',
    email: 'fatima.m@example.ae',
    country: 'United Arab Emirates',
    currency: 'AED',
    amount: 'AED 290',
    gateway: 'STRIPE',
    paymentStatus: 'PAID',
    orderStatus: 'PROCESSING',
    date: '2026-11-21',
  },
  {
    id: 'EZ-2026-1040',
    customer: 'Khalid Al-Thani',
    email: 'khalid.t@example.qa',
    country: 'Qatar',
    currency: 'QAR',
    amount: 'QAR 300',
    gateway: 'STRIPE',
    paymentStatus: 'PAID',
    orderStatus: 'CONFIRMED',
    date: '2026-11-20',
  },
  {
    id: 'EZ-2026-1039',
    customer: 'Riya Sharma',
    email: 'riya.sharma@example.in',
    country: 'India',
    currency: 'INR',
    amount: '₹2,190',
    gateway: 'RAZORPAY',
    paymentStatus: 'PAID',
    orderStatus: 'DELIVERED',
    date: '2026-11-19',
  },
];

export const ADMIN_CATEGORIES = [
  { slug: 'fresh-citrus', name: 'Fresh & Citrus', products: 16, signatureNotes: 'Calabrian Bergamot, Green Tea, Alpine Musk' },
  { slug: 'floral', name: 'Floral', products: 14, signatureNotes: 'Turkish Damask Rose, Grasse Jasmine, Peony' },
  { slug: 'woody', name: 'Woody', products: 18, signatureNotes: 'Mysore Sandalwood, Atlas Cedar, Haitian Vetiver' },
  { slug: 'oud', name: 'Oud', products: 12, signatureNotes: 'Cambodian Agarwood, Assam Oud, Royal Saffron' },
  { slug: 'oriental', name: 'Oriental', products: 15, signatureNotes: 'Golden Amber, Madagascar Vanilla, Roasted Tonka' },
];
