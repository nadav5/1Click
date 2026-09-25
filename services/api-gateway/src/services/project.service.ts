import { ProjectModel, IProject, ProjectStatus } from '../models/project.model';
import { kafkaProducerService } from './kafka.producer';

export class ProjectService {
  public async createStoreGenerationRequest(productUrl: string): Promise<IProject> {
    // 1. Create project in MongoDB with PENDING status
    const project = new ProjectModel({
      productUrl,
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

    // 2. Publish event to Kafka
    try {
      await kafkaProducerService.publishStoreGenerationRequest({
        projectId: project._id.toString(),
        productUrl: project.productUrl,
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
      throw kafkaError;
    }

    return project;
  }

  public async getProjectById(projectId: string): Promise<IProject | null> {
    return ProjectModel.findById(projectId).exec();
  }
}

export const projectService = new ProjectService();
