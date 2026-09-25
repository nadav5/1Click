import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { projectService } from '../services/project.service';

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

      const { productUrl } = validationResult.data;
      const project = await projectService.createStoreGenerationRequest(productUrl);

      res.status(201).json({
        success: true,
        message: 'Store generation request successfully queued',
        data: {
          projectId: project._id,
          productUrl: project.productUrl,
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
}

export const storeController = new StoreController();
