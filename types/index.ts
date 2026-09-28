import type { Product, ProductAsset, Campaign, ShopifyConnection, MetaConnection } from '@prisma/client';

export type { Product, ProductAsset, Campaign, ShopifyConnection, MetaConnection };

export type ProductWithAssets = Product & {
  assets: ProductAsset[];
  campaigns: Campaign[];
};

export type ProductStatus =
  | 'SCRAPING'
  | 'COPY_PROCESSING'
  | 'MEDIA_PROCESSING'
  | 'READY'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'ERROR';

export type AssetType = 'ORIGINAL' | 'CLEANED' | 'LIFESTYLE' | 'VIDEO';
export type AssetStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'ERROR';
export type CampaignStatus = 'DRAFT' | 'LAUNCHING' | 'LIVE' | 'PAUSED' | 'FAILED';

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
}

export interface CreateProductResponse {
  productId: string;
  status: ProductStatus;
}

export interface CampaignLaunchPayload {
  name: string;
  budget: number;
  duration: number;
  audience: {
    interests?: string[];
    ageMin?: number;
    ageMax?: number;
    genders?: number[];
    countries?: string[];
  };
  adFormat: 'SINGLE_IMAGE' | 'CAROUSEL' | 'VIDEO';
  assetId?: string;
  websiteUrl: string;
  pageId: string;
}
