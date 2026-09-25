import {
  ProjectModel,
  IProject,
  ProjectStatus,
  TargetLanguage,
  DesignStyle,
} from '../models/project.model';
import { kafkaProducerService } from './kafka.producer';
import { sseService } from './sse.service';

export interface CreateStoreRequestDTO {
  productUrl: string;
  targetLanguage?: TargetLanguage;
  designStyle?: DesignStyle;
}

export interface UpdateProjectStatusDTO {
  status: ProjectStatus;
  progressStep: string;
  message?: string;
  rawProductData?: Record<string, unknown>;
  copyData?: Record<string, unknown>;
  imageAssets?: Array<any>;
  generatedStoreCode?: Record<string, unknown>;
  error?: string;
}

export class ProjectService {
  public async createStoreGenerationRequest(dto: CreateStoreRequestDTO): Promise<IProject> {
    const targetLanguage = dto.targetLanguage || TargetLanguage.EN;
    const designStyle = dto.designStyle || DesignStyle.MINIMALIST;

    // 1. Create project in MongoDB with PENDING status
    const project = new ProjectModel({
      productUrl: dto.productUrl,
      targetLanguage,
      designStyle,
      status: ProjectStatus.PENDING,
      progressStep: 'STORE_REQUEST_RECEIVED',
      history: [
        {
          status: ProjectStatus.PENDING,
          message: 'Store generation request received and queued',
          timestamp: new Date(),
        },
      ],
    });

    await project.save();
    console.log(`[ProjectService] Saved project ${project._id} with status ${project.status}`);

    // Broadcast initial state to SSE listeners
    sseService.broadcast(project._id.toString(), {
      projectId: project._id.toString(),
      status: project.status,
      progressStep: project.progressStep,
      message: 'Store generation request received and queued',
      timestamp: new Date().toISOString(),
    });

    // 2. Publish event to Kafka
    try {
      await kafkaProducerService.publishStoreGenerationRequest({
        projectId: project._id.toString(),
        productUrl: project.productUrl,
        targetLanguage,
        designStyle,
        createdAt: project.createdAt.toISOString(),
      });
    } catch (kafkaError) {
      console.error(
        `[ProjectService] Failed to publish Kafka event for project ${project._id}, updating status to FAILED`,
        kafkaError
      );
      project.status = ProjectStatus.FAILED;
      project.error = 'Failed to publish event to message queue';
      project.history.push({
        status: ProjectStatus.FAILED,
        message: 'Failed to enqueue store generation request',
        timestamp: new Date(),
      });
      await project.save();

      sseService.broadcast(project._id.toString(), {
        projectId: project._id.toString(),
        status: ProjectStatus.FAILED,
        progressStep: 'ERROR',
        message: 'Failed to enqueue store generation request',
        timestamp: new Date().toISOString(),
      });

      throw kafkaError;
    }

    return project;
  }

  public async updateProjectStatus(projectId: string, update: UpdateProjectStatusDTO): Promise<IProject | null> {
    const project = await ProjectModel.findById(projectId);
    if (!project) return null;

    project.status = update.status;
    project.progressStep = update.progressStep;

    if (update.rawProductData) project.rawProductData = update.rawProductData;
    if (update.copyData) project.copyData = update.copyData as any;
    if (update.imageAssets) project.imageAssets = update.imageAssets as any;
    if (update.generatedStoreCode) project.generatedStoreCode = update.generatedStoreCode as any;
    if (update.error) project.error = update.error;

    project.history.push({
      status: update.status,
      message: update.message,
      timestamp: new Date(),
    });

    await project.save();

    // Broadcast SSE update
    sseService.broadcast(projectId, {
      projectId,
      status: project.status,
      progressStep: project.progressStep,
      message: update.message || `Status updated to ${project.status}`,
      timestamp: new Date().toISOString(),
      data: {
        rawProductData: project.rawProductData,
        copyData: project.copyData,
        imageAssets: project.imageAssets,
        generatedStoreCode: project.generatedStoreCode,
      },
    });

    return project;
  }

  public async getProjectById(projectId: string): Promise<IProject | null> {
    return ProjectModel.findById(projectId).exec();
  }

  public async listProjects(limit = 20): Promise<IProject[]> {
    return ProjectModel.find().sort({ createdAt: -1 }).limit(limit).exec();
  }

  public async customizeProject(projectId: string, prompt: string): Promise<IProject | null> {
    const project = await ProjectModel.findById(projectId);
    if (!project) return null;

    project.customizationHistory = project.customizationHistory || [];
    project.customizationHistory.push({
      prompt,
      timestamp: new Date(),
    });

    project.history.push({
      status: project.status,
      message: `Customization prompt applied: "${prompt}"`,
      timestamp: new Date(),
    });

    await project.save();

    // Broadcast update via SSE
    sseService.broadcast(projectId, {
      projectId,
      status: project.status,
      progressStep: 'CUSTOMIZATION_APPLIED',
      message: `שינוי עודכן: "${prompt}"`,
      timestamp: new Date().toISOString(),
      data: {
        customizationHistory: project.customizationHistory,
      },
    });

    return project;
  }
}

export const projectService = new ProjectService();
