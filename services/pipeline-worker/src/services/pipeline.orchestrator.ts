import { scraperService } from './scraper.service';
import { copywriterService } from './copywriter.service';
import { imageStudioService } from './image-studio.service';
import { uiBuilderService } from './ui-builder.service';
import { ProjectModel, ProjectStatus, TargetLanguage, DesignStyle } from '../models/project.model';

export interface StartPipelinePayload {
  projectId: string;
  productUrl: string;
  targetLanguage?: TargetLanguage;
  designStyle?: DesignStyle;
}

export class PipelineOrchestrator {
  public async executePipeline(payload: StartPipelinePayload): Promise<void> {
    const { projectId, productUrl } = payload;
    const targetLanguage = payload.targetLanguage || TargetLanguage.EN;
    const designStyle = payload.designStyle || DesignStyle.MINIMALIST;

    console.log(`\n======================================================`);
    console.log(`🚀 Starting Full AI Pipeline for Project: ${projectId}`);
    console.log(`   URL: ${productUrl}`);
    console.log(`   Language: ${targetLanguage} | Style: ${designStyle}`);
    console.log(`======================================================\n`);

    try {
      // 1. Service A: Scraper
      const rawProduct = await scraperService.scrapeProduct(projectId, productUrl);

      // 2. Service B: AI Copywriter
      const copyData = await copywriterService.generateCopy(projectId, rawProduct, targetLanguage);

      // 3. Service C: AI Image Studio
      const imageAssets = await imageStudioService.processImages(projectId, rawProduct, copyData);

      // 4. Service D: UI Code Generator
      await uiBuilderService.buildStore(projectId, rawProduct, copyData, imageAssets, targetLanguage, designStyle);

      console.log(`\n🎉 Project ${projectId} successfully generated end-to-end!\n`);
    } catch (error) {
      console.error(`[PipelineOrchestrator] Error processing project ${projectId}:`, error);
      await ProjectModel.findByIdAndUpdate(projectId, {
        status: ProjectStatus.FAILED,
        progressStep: 'ERROR',
        error: (error as Error).message,
        $push: {
          history: {
            status: ProjectStatus.FAILED,
            message: `Pipeline failed: ${(error as Error).message}`,
            timestamp: new Date(),
          },
        },
      });
    }
  }
}

export const pipelineOrchestrator = new PipelineOrchestrator();
