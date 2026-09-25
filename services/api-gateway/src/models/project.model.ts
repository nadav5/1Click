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

export interface IProject extends Document {
  productUrl: string;
  status: ProjectStatus;
  progressStep: string;
  rawProductData?: Record<string, unknown>;
  copyData?: Record<string, unknown>;
  imageAssets?: Record<string, unknown>[];
  generatedStoreCode?: Record<string, unknown>;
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
