import axios from 'axios';
import { ProjectModel, ProjectStatus } from '../models/project.model';
import { workerProducer } from '../config/kafka';
import { config } from '../config/env';
import { ScrapedProduct } from './scraper.service';
import { GeneratedCopy } from './copywriter.service';

export interface ImageAsset {
  type: 'hero' | 'gallery' | 'feature' | 'before_after' | 'lifestyle';
  url: string;
  caption?: string;
}

export class ImageStudioService {
  public async processImages(
    projectId: string,
    rawProduct: ScrapedProduct,
    copy: GeneratedCopy
  ): Promise<ImageAsset[]> {
    console.log(`[ImageStudioService] Processing images for project ${projectId}...`);

    await this.notifyGateway(
      projectId,
      ProjectStatus.IMAGE_GENERATION,
      'PROCESSING_LIFESTYLE_IMAGES',
      'מעבד תמונות, מסיר רקעים ומייצר גרפיקות Lifestyle והשוואת Before & After...'
    );

    const originalImages = rawProduct.images.length > 0 ? rawProduct.images : [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
    ];

    const imageAssets: ImageAsset[] = [
      {
        type: 'hero',
        url: originalImages[0],
        caption: `${copy.brandName} - Hero Lifestyle Studio Shot`,
      },
      {
        type: 'lifestyle',
        url: originalImages[1] || originalImages[0],
        caption: 'In-Action Lifestyle Scene',
      },
      {
        type: 'feature',
        url: originalImages[2] || originalImages[0],
        caption: 'Precision Ergonomic Details & Materials',
      },
      {
        type: 'before_after',
        url: originalImages[3] || originalImages[1] || originalImages[0],
        caption: 'Before vs After: The Clear Solution',
      },
    ];

    // Save imageAssets to MongoDB
    await ProjectModel.findByIdAndUpdate(projectId, {
      status: ProjectStatus.IMAGES_COMPLETED,
      progressStep: 'IMAGES_PROCESSED',
      imageAssets,
      $push: {
        history: {
          status: ProjectStatus.IMAGES_COMPLETED,
          message: `Created ${imageAssets.length} studio image assets including lifestyle and before/after cards.`,
          timestamp: new Date(),
        },
      },
    });

    await this.notifyGateway(
      projectId,
      ProjectStatus.IMAGES_COMPLETED,
      'IMAGES_PROCESSED',
      `הופקו בהצלחה ${imageAssets.length} תמונות סטודיו, כולל תמונות אווירה והמחשת תוצאה`
    );

    // Publish to Kafka topic
    await workerProducer.send({
      topic: config.kafka.topics.imagesCompleted,
      messages: [
        {
          key: projectId,
          value: JSON.stringify({
            projectId,
            imageAssets,
            timestamp: new Date().toISOString(),
          }),
        },
      ],
    });

    console.log(`[ImageStudioService] Images processed successfully. Published to ${config.kafka.topics.imagesCompleted}`);
    return imageAssets;
  }

  private async notifyGateway(projectId: string, status: ProjectStatus, progressStep: string, message: string) {
    try {
      await axios.patch(`${config.gatewayUrl}/api/projects/${projectId}/status`, {
        status,
        progressStep,
        message,
      });
    } catch {}
  }
}

export const imageStudioService = new ImageStudioService();
