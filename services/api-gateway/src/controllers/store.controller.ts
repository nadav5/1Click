import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { projectService } from '../services/project.service';
import { sseService } from '../services/sse.service';
import { DesignStyle, TargetLanguage, ProjectStatus } from '../models/project.model';

const generateStoreSchema = z.object({
  productUrl: z
    .string({
      required_error: 'productUrl is required',
    })
    .url('productUrl must be a valid URL')
    .refine(
      (url) => url.startsWith('http://') || url.startsWith('https://'),
      'productUrl must begin with http:// or https://'
    ),
  targetLanguage: z.nativeEnum(TargetLanguage).default(TargetLanguage.EN).optional(),
  designStyle: z.nativeEnum(DesignStyle).default(DesignStyle.MINIMALIST).optional(),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(ProjectStatus),
  progressStep: z.string(),
  message: z.string().optional(),
  rawProductData: z.record(z.unknown()).optional(),
  copyData: z.record(z.unknown()).optional(),
  imageAssets: z.array(z.any()).optional(),
  generatedStoreCode: z.record(z.unknown()).optional(),
  error: z.string().optional(),
});

export class StoreController {
  public async generateStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validationResult = generateStoreSchema.safeParse(req.body);

      if (!validationResult.success) {
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          details: validationResult.error.flatten().fieldErrors,
        });
        return;
      }

      const { productUrl, targetLanguage, designStyle } = validationResult.data;
      const project = await projectService.createStoreGenerationRequest({
        productUrl,
        targetLanguage,
        designStyle,
      });

      res.status(201).json({
        success: true,
        message: 'Store generation request successfully queued',
        data: {
          projectId: project._id,
          productUrl: project.productUrl,
          targetLanguage: project.targetLanguage,
          designStyle: project.designStyle,
          status: project.status,
          progressStep: project.progressStep,
          createdAt: project.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public async getProjectStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const project = await projectService.getProjectById(id);

      if (!project) {
        res.status(404).json({
          success: false,
          error: 'Project not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  public async streamProjectProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const project = await projectService.getProjectById(id);

      if (!project) {
        res.status(404).json({
          success: false,
          error: 'Project not found',
        });
        return;
      }

      // Set headers for Server-Sent Events (SSE)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      // Send initial status event
      res.write(
        `event: initial\ndata: ${JSON.stringify({
          projectId: project._id,
          status: project.status,
          progressStep: project.progressStep,
          history: project.history,
        })}\n\n`
      );

      // Register client for live broadcasts
      sseService.addClient(id, res);
    } catch (error) {
      next(error);
    }
  }

  public async updateProjectStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const validationResult = updateStatusSchema.safeParse(req.body);

      if (!validationResult.success) {
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          details: validationResult.error.flatten().fieldErrors,
        });
        return;
      }

      const updatedProject = await projectService.updateProjectStatus(id, validationResult.data);
      if (!updatedProject) {
        res.status(404).json({
          success: false,
          error: 'Project not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Status updated and broadcasted successfully',
        data: updatedProject,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const storeController = new StoreController();
