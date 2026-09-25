import { Schema, model } from 'mongoose';

export enum ThemeStyle {
  LUXURY_EDITORIAL = 'luxury_editorial',
  MODERN_MINIMAL = 'modern_minimal',
  NEO_BRUTALIST = 'neo_brutalist',
  DARK_LUXE = 'dark_luxe',
}

export interface IStoreProduct {
  id: string;
  title: string;
  aliExpressUrl?: string;
  category: string;
  originalPrice: number;
  salePrice: number;
  currency: string;
  rating: number;
  reviewsCount: number;
  badge?: string;
  description: string;
  marketingHooks: string[];
  benefits: Array<{ title: string; description: string; icon: string }>;
  specs: Record<string, string>;
  faqs: Array<{ question: string; answer: string }>;
  images: Array<{ url: string; type: string }>;
  variants: Array<{ name: string; options: string[] }>;
  isFeatured: boolean;
  inStock: boolean;
  createdAt: Date;
}

export interface IStoreSettings {
  freeShippingThreshold: number;
  supportEmail: string;
  supportPhone: string;
  whatsappNumber: string;
  countdownHours: number;
  trustBadges: string[];
}

export interface IStore {
  _id?: any;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  themeStyle: ThemeStyle;
  currency: string;
  categories: string[];
  bannerText: string;
  products: IStoreProduct[];
  settings: IStoreSettings;
  createdAt?: Date;
  updatedAt?: Date;
  save?: () => Promise<any>;
}

const StoreProductSchema = new Schema<IStoreProduct>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    aliExpressUrl: { type: String },
    category: { type: String, required: true, default: 'כללי' },
    originalPrice: { type: Number, required: true },
    salePrice: { type: Number, required: true },
    currency: { type: String, default: 'ILS' },
    rating: { type: Number, default: 4.9 },
    reviewsCount: { type: Number, default: 120 },
    badge: { type: String },
    description: { type: String, default: '' },
    marketingHooks: { type: [String], default: [] },
    benefits: [
      {
        title: { type: String },
        description: { type: String },
        icon: { type: String },
      },
    ],
    specs: { type: Schema.Types.Mixed, default: {} },
    faqs: [
      {
        question: { type: String },
        answer: { type: String },
      },
    ],
    images: [
      {
        url: { type: String },
        type: { type: String, default: 'gallery' },
      },
    ],
    variants: [
      {
        name: { type: String },
        options: { type: [String] },
      },
    ],
    isFeatured: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const StoreSchema = new Schema<IStore>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    tagline: { type: String, default: 'קולקציית מוצרים נבחרת לחיים מודרניים' },
    description: { type: String, default: 'חנות אונליין פרימיום עם משלוחים מהירים ואחריות מלאה' },
    logoUrl: { type: String },
    themeStyle: {
      type: String,
      enum: Object.values(ThemeStyle),
      default: ThemeStyle.LUXURY_EDITORIAL,
    },
    currency: { type: String, default: 'ILS' },
    categories: {
      type: [String],
      default: ['אלקטרוניקה וגאדג׳טים', 'בית ולייפסטייל', 'אופנה ואקססוריז', 'טיפוח וביוטי'],
    },
    bannerText: {
      type: String,
      default: 'משלוח אקספרס מהיר חינם על כל ההזמנות מעל ₪199 | 30 ימי ניסיון והחזר כספי מלא',
    },
    products: { type: [StoreProductSchema], default: [] },
    settings: {
      freeShippingThreshold: { type: Number, default: 199 },
      supportEmail: { type: String, default: 'support@dropship-studio.com' },
      supportPhone: { type: String, default: '050-1234567' },
      whatsappNumber: { type: String, default: '972501234567' },
      countdownHours: { type: Number, default: 4 },
      trustBadges: {
        type: [String],
        default: ['SSL Encrypted Checkout', 'Fast Express Shipping', '30-Day Money Back', 'Verified Quality'],
      },
    },
  },
  { timestamps: true }
);

export const StoreModel = model<IStore>('Store', StoreSchema);
