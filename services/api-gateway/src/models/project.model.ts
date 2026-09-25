import { Schema, model, Document } from 'mongoose';

export enum ProjectStatus {
  PENDING = 'PENDING',
  SCRAPING = 'SCRAPING',
  SCRAPED = 'SCRAPED',
  COPYWRITING = 'COPYWRITING',
  COPY_COMPLETED = 'COPY_COMPLETED',
  IMAGE_GENERATION = 'IMAGE_GENERATION',
  IMAGES_COMPLETED = 'IMAGES_COMPLETED',
  UI_BUILDING = 'UI_BUILDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum DesignStyle {
  MINIMALIST = 'minimalist',
  AGGRESSIVE = 'aggressive',
  LUXURY = 'luxury',
  MODERN = 'modern',
}

export enum TargetLanguage {
  EN = 'en',
  HE = 'he',
  ES = 'es',
  FR = 'fr',
  DE = 'de',
}

export interface IProject extends Document {
  productUrl: string;
  targetLanguage: TargetLanguage;
  designStyle: DesignStyle;
  status: ProjectStatus;
  progressStep: string;
  rawProductData?: Record<string, unknown>;
  copyData?: {
    brandName?: string;
    marketingHooks?: string[];
    productDescription?: string;
    faqs?: Array<{ question: string; answer: string }>;
    benefits?: string[];
  };
  imageAssets?: Array<{
    type: 'original' | 'bg_removed' | 'lifestyle';
    url: string;
    caption?: string;
  }>;
  generatedStoreCode?: {
    reactCode?: string;
    ast?: Record<string, unknown>;
    components?: Record<string, unknown>;
    previewUrl?: string;
  };
  customizationHistory?: Array<{
    prompt: string;
    timestamp: Date;
  }>;
  error?: string | null;
  history: Array<{
    status: ProjectStatus;
    message?: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    productUrl: {
      type: String,
      required: [true, 'productUrl is required'],
      trim: true,
    },
    targetLanguage: {
      type: String,
      enum: Object.values(TargetLanguage),
      default: TargetLanguage.EN,
    },
    designStyle: {
      type: String,
      enum: Object.values(DesignStyle),
      default: DesignStyle.MINIMALIST,
    },
    status: {
      type: String,
      enum: Object.values(ProjectStatus),
      default: ProjectStatus.PENDING,
      index: true,
    },
    progressStep: {
      type: String,
      default: 'STORE_REQUEST_RECEIVED',
    },
    rawProductData: {
      type: Schema.Types.Mixed,
      default: null,
    },
    copyData: {
      type: Schema.Types.Mixed,
      default: null,
    },
    imageAssets: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    generatedStoreCode: {
      type: Schema.Types.Mixed,
      default: null,
    },
    customizationHistory: [
      {
        prompt: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    error: {
      type: String,
      default: null,
    },
    history: [
      {
        status: { type: String, required: true },
        message: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const ProjectModel = model<IProject>('Project', ProjectSchema);
