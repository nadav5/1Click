import { Response } from 'express';

export interface ProgressUpdateMessage {
  projectId: string;
  status: string;
  progressStep: string;
  message: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

export class SSEService {
  private static instance: SSEService;
  private clients: Map<string, Set<Response>> = new Map();

  private constructor() {
    // Heartbeat every 20 seconds to keep connection alive
    const heartbeatTimer = setInterval(() => {
      this.sendHeartbeat();
    }, 20000);
    heartbeatTimer.unref();
  }

  public static getInstance(): SSEService {
    if (!SSEService.instance) {
      SSEService.instance = new SSEService();
    }
    return SSEService.instance;
  }

  public addClient(projectId: string, res: Response): void {
    if (!this.clients.has(projectId)) {
      this.clients.set(projectId, new Set());
    }
    this.clients.get(projectId)!.add(res);

    // Initial connection comment
    res.write(`: connected to project stream ${projectId}\n\n`);

    res.on('close', () => {
      const projectClients = this.clients.get(projectId);
      if (projectClients) {
        projectClients.delete(res);
        if (projectClients.size === 0) {
          this.clients.delete(projectId);
        }
      }
    });
  }

  public broadcast(projectId: string, data: ProgressUpdateMessage): void {
    const projectClients = this.clients.get(projectId);
    if (!projectClients || projectClients.size === 0) return;

    const payload = `event: progress\ndata: ${JSON.stringify(data)}\n\n`;
    projectClients.forEach((client) => {
      client.write(payload);
    });
  }

  private sendHeartbeat(): void {
    this.clients.forEach((projectClients) => {
      projectClients.forEach((client) => {
        client.write(': ping\n\n');
      });
    });
  }
}

export const sseService = SSEService.getInstance();
