import type {
  DiscoveredRepository,
  IntegrationSyncRun,
  ProjectRepository,
  SyncType,
} from '@eah/contracts';
import { Injectable, Logger } from '@nestjs/common';
import type { AuthorizedProject } from '../../authorization/authorization.service.js';
import { AppError } from '../../common/errors/app-error.js';
import { IntegrationSyncQueue } from '../../infrastructure/queue/integration-sync-queue.js';
import {
  type ConnectionRecord,
  ConnectionRepository,
} from '../connections/connection.repository.js';
import type { ActorContext } from '../connections/connections.service.js';
import { type RepositoryRecord, SyncRepository, type SyncRunRecord } from './sync.repository.js';

export const SYNC_AUDIT_ACTIONS = {
  request: 'integration.sync.request',
  selectRepositories: 'integration.repositories.select',
} as const;

/** Error code of runs whose job could not be enqueued. */
export const ENQUEUE_FAILED_CODE = 'enqueue_failed';

/**
 * Discovery, repository selection and synchronization of a project's connection
 * (ADR-0027). Provider calls never happen here: the worker performs them and
 * reports through the persisted sync run.
 */
@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly connections: ConnectionRepository,
    private readonly sync: SyncRepository,
    private readonly queue: IntegrationSyncQueue,
  ) {}

  async start(
    project: AuthorizedProject,
    actor: ActorContext,
    connectionId: string,
    syncType: SyncType,
  ): Promise<IntegrationSyncRun> {
    const connection = await this.load(project, connectionId);
    assertUsable(connection);
    const scope = scopeOf(project);
    if (syncType === 'INCREMENTAL') {
      const repositories = await this.sync.listRepositories(scope, connectionId);
      if (repositories.length === 0) {
        throw AppError.conflict('Selecione ao menos um repositório antes de sincronizar.');
      }
    }

    const result = await this.sync.startRun(scope, connectionId, syncType, {
      action: SYNC_AUDIT_ACTIONS.request,
      correlationId: actor.correlationId,
      userId: actor.userId,
      metadata: { provider: connection.provider, syncType },
    });
    if (result.kind === 'busy') {
      throw AppError.conflict('Já existe uma sincronização em andamento para esta integração.');
    }
    if (result.kind === 'unavailable') {
      throw AppError.conflict('A integração foi desabilitada ou perdeu a credencial.');
    }

    try {
      await this.queue.enqueue({
        syncRunId: result.run.id,
        organizationId: project.organizationId,
        projectId: project.id,
        integrationId: connectionId,
        requestedByUserId: actor.userId,
        correlationId: actor.correlationId,
      });
    } catch (error) {
      this.logger.error(
        { err: error, correlationId: actor.correlationId, syncRunId: result.run.id },
        'Could not enqueue synchronization',
      );
      await this.sync.failUnqueuedRun(scope, result.run.id, ENQUEUE_FAILED_CODE);
      throw AppError.serviceUnavailable(
        'A fila de sincronização está indisponível. Tente novamente em instantes.',
      );
    }
    return toSyncRun(result.run);
  }

  async listRuns(project: AuthorizedProject, connectionId: string): Promise<IntegrationSyncRun[]> {
    await this.load(project, connectionId);
    const runs = await this.sync.listRuns(scopeOf(project), connectionId);
    return runs.map(toSyncRun);
  }

  async listDiscovered(
    project: AuthorizedProject,
    connectionId: string,
  ): Promise<DiscoveredRepository[]> {
    await this.load(project, connectionId);
    const records = await this.sync.listDiscovered(scopeOf(project), connectionId);
    return records.map((record) => ({
      externalId: record.externalId,
      fullName: record.metadata.fullName,
      description: record.metadata.description,
      url: record.url,
      defaultBranch: record.metadata.defaultBranch,
      visibility: record.metadata.visibility,
      primaryLanguage: record.metadata.primaryLanguage,
      archived: record.metadata.archived,
      lastDiscoveredAt: record.lastDiscoveredAt?.toISOString() ?? null,
      repositoryId: record.repositoryId,
    }));
  }

  async listRepositories(
    project: AuthorizedProject,
    connectionId: string,
  ): Promise<ProjectRepository[]> {
    await this.load(project, connectionId);
    const records = await this.sync.listRepositories(scopeOf(project), connectionId);
    return records.map(toProjectRepository);
  }

  async selectRepositories(
    project: AuthorizedProject,
    actor: ActorContext,
    connectionId: string,
    externalIds: readonly string[],
  ): Promise<ProjectRepository[]> {
    const connection = await this.load(project, connectionId);
    const result = await this.sync.selectRepositories(scopeOf(project), connectionId, externalIds, {
      action: SYNC_AUDIT_ACTIONS.selectRepositories,
      correlationId: actor.correlationId,
      userId: actor.userId,
      metadata: { provider: connection.provider },
    });
    if (result.kind === 'unknown') {
      throw AppError.validation([
        {
          path: 'externalIds',
          message: `${result.externalIds.length} repositório(s) não encontrado(s) na última descoberta.`,
        },
      ]);
    }
    return result.repositories.map(toProjectRepository);
  }

  private async load(project: AuthorizedProject, connectionId: string): Promise<ConnectionRecord> {
    const record = await this.connections.findForProject(scopeOf(project), connectionId);
    if (!record) {
      throw AppError.notFound('Integração');
    }
    return record;
  }
}

function assertUsable(connection: ConnectionRecord): void {
  if (connection.status === 'DISABLED' || !connection.enabled) {
    throw AppError.conflict('A integração está desabilitada.');
  }
  if (!connection.credential) {
    throw AppError.conflict('A integração não possui credencial ativa.');
  }
}

function scopeOf(project: AuthorizedProject) {
  return { organizationId: project.organizationId, projectId: project.id };
}

export function toSyncRun(record: SyncRunRecord): IntegrationSyncRun {
  return {
    id: record.id,
    connectionId: record.integrationId,
    type: record.syncType,
    status: record.status,
    processedItems: record.processedItems,
    failedItems: record.failedItems,
    errorCode: record.errorSummary,
    startedAt: record.startedAt?.toISOString() ?? null,
    completedAt: record.completedAt?.toISOString() ?? null,
    createdAt: record.createdAt.toISOString(),
  };
}

function toProjectRepository(record: RepositoryRecord): ProjectRepository {
  return {
    id: record.id,
    connectionId: record.integrationId,
    externalId: record.externalId,
    fullName: record.fullName,
    description: record.description,
    url: record.repositoryUrl,
    defaultBranch: record.defaultBranch,
    visibility: record.visibility,
    primaryLanguage: record.primaryLanguage,
    branches: record.branches.map((branch) => ({
      name: branch.name,
      headCommitSha: branch.headCommitSha,
      isDefault: branch.isDefault,
      updatedAt: branch.updatedAt.toISOString(),
    })),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
