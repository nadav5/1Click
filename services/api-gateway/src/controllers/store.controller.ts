import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { projectService } from '../services/project.service';
import { sseService } from '../services/sse.service';
import { DesignStyle, TargetLanguage, ProjectStatus } from '../models/project.model';
import { storeManagerService } from '../services/store-manager.service';
import { storefrontRendererService } from '../services/storefront-renderer.service';
import { ThemeStyle } from '../models/store.model';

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

const importProductSchema = z.object({
  url: z.string().url('A valid URL is required'),
  category: z.string().optional(),
  profitMultiplier: z.number().positive().optional(),
  customPrice: z.number().positive().optional(),
  isFeatured: z.boolean().optional(),
});

export class StoreController {
  // ==========================================
  // MULTI-PRODUCT SHOPIFY STORE ENDPOINTS
  // ==========================================

  public async getDefaultStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const store = await storeManagerService.getDefaultStore();
      res.status(200).json({
        success: true,
        data: store,
      });
    } catch (error) {
      next(error);
    }
  }

  public async getStoreById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const store = await storeManagerService.getStoreById(id);
      if (!store) {
        res.status(404).json({ success: false, error: 'Store not found' });
        return;
      }
      res.status(200).json({ success: true, data: store });
    } catch (error) {
      next(error);
    }
  }

  public async getStoreBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug } = req.params as { slug: string };
      const store = await storeManagerService.getStoreBySlug(slug);
      if (!store) {
        res.status(404).json({ success: false, error: 'Store not found' });
        return;
      }
      res.status(200).json({ success: true, data: store });
    } catch (error) {
      next(error);
    }
  }

  public async updateStoreTheme(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const { theme } = req.body;

      if (!theme || !Object.values(ThemeStyle).includes(theme)) {
        res.status(400).json({
          success: false,
          error: `Invalid theme style. Must be one of: ${Object.values(ThemeStyle).join(', ')}`,
        });
        return;
      }

      const updated = await storeManagerService.updateTheme(id, theme as ThemeStyle);
      if (!updated) {
        res.status(404).json({ success: false, error: 'Store not found' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Theme updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  public async importProductToStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const validation = importProductSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          details: validation.error.flatten().fieldErrors,
        });
        return;
      }

      const result = await storeManagerService.importProductFromAliExpress(id, validation.data);

      res.status(201).json({
        success: true,
        message: 'Product imported successfully into store catalog',
        data: {
          store: result.store,
          product: result.product,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public async deleteProductFromStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id, productId } = req.params as { id: string; productId: string };
      const updated = await storeManagerService.deleteProduct(id, productId);
      if (!updated) {
        res.status(404).json({ success: false, error: 'Store not found' });
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Product removed from catalog',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  public async toggleProductFeatured(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id, productId } = req.params as { id: string; productId: string };
      const updated = await storeManagerService.toggleFeatured(id, productId);
      if (!updated) {
        res.status(404).json({ success: false, error: 'Store not found' });
        return;
      }
      res.status(200).json({
        success: true,
        message: 'Product featured status toggled',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  public async renderLiveStorefront(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { slug, productId } = req.params as { slug?: string; productId?: string };
      let store = slug ? await storeManagerService.getStoreBySlug(slug) : null;

      if (!store) {
        store = await storeManagerService.getDefaultStore();
      }

      const html = storefrontRendererService.renderStore(store, productId);

      res.removeHeader('Content-Security-Policy');
      res.setHeader('X-Frame-Options', 'ALLOWALL');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // SINGLE-PRODUCT LANDING PIPELINE (PRESERVED)
  // ==========================================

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

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      res.write(
        `event: initial\ndata: ${JSON.stringify({
          projectId: project._id,
          status: project.status,
          progressStep: project.progressStep,
          history: project.history,
        })}\n\n`
      );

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

  public async listProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const projects = await projectService.listProjects();
      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error) {
      next(error);
    }
  }

  public async previewStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const project = await projectService.getProjectById(id);

      if (!project) {
        res.status(404).send('<h3>Project not found</h3>');
        return;
      }

      const html = (project.generatedStoreCode as any)?.htmlBundle;
      if (!html) {
        res.status(200).send(`
          <!DOCTYPE html>
          <html>
            <head><meta charset="utf-8"><script src="https://cdn.tailwindcss.com"></script></head>
            <body class="bg-slate-50 min-h-screen flex items-center justify-center p-6 text-center font-sans">
              <div class="max-w-md p-8 bg-white rounded-3xl shadow-xl border border-slate-200 space-y-4">
                <div class="w-12 h-12 mx-auto rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 text-2xl animate-spin">⏳</div>
                <h2 class="text-xl font-bold text-slate-800">החנות נמצאת בתהליך בנייה</h2>
                <p class="text-sm text-slate-500">סטטוס נוכחי: ${project.status} (${project.progressStep})</p>
                <p class="text-xs text-slate-400">העמוד יתרענן אוטומטית עם סיום התהליך...</p>
                <script>setTimeout(function() { window.location.reload(); }, 3000);</script>
              </div>
            </body>
          </html>
        `);
        return;
      }

      res.removeHeader('Content-Security-Policy');
      res.setHeader('X-Frame-Options', 'ALLOWALL');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error) {
      next(error);
    }
  }

  public async customizeStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const { prompt } = req.body;

      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({
          success: false,
          error: 'prompt is required',
        });
        return;
      }

      const project = await projectService.customizeProject(id, prompt);
      if (!project) {
        res.status(404).json({ success: false, error: 'Project not found' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Customization applied successfully',
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  public async exportStore(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params as { id: string };
      const project = await projectService.getProjectById(id);

      if (!project || !project.generatedStoreCode) {
        res.status(404).json({ success: false, error: 'Store code not found or not yet generated' });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          projectId: project._id,
          productUrl: project.productUrl,
          brandName: (project.copyData as any)?.brandName || 'Store',
          reactCode: (project.generatedStoreCode as any).reactCode,
          htmlBundle: (project.generatedStoreCode as any).htmlBundle,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const storeController = new StoreController();
