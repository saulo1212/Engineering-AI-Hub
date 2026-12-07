import {
  GIT_REPOSITORY_RESOURCE_TYPE,
  type GitRepositoryResourceMetadata,
  gitRepositoryResourceMetadataSchema,
  type SyncType,
} from '@eah/contracts';
import { Prisma } from '@eah/database';
import { Injectable, Logger } from '@nestjs/common';
import { toAuditEventData } from '../../audit/audit.service.js';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import {
  CONNECTION_AUDIT_RESOURCE,
  type PrivilegedAudit,
  type ProjectScope,
} from '../connections/connection.repository.js';

/** A run still PENDING or RUNNING after this long is considered abandoned. */
export const STALE_SYNC_RUN_MS = 60 * 60 * 1000;
/** Error code stored on runs closed as abandoned. */
export const STALE_SYNC_RUN_CODE = 'stale';
export const SYNC_RUN_HISTORY_LIMIT = 20;

export interface SyncRunRecord {
  readonly id: string;
  readonly integrationId: string;
  readonly syncType: 'FULL' | 'INCREMENTAL' | 'PERMISSIONS' | 'DISCOVERY';
  readonly status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'PARTIAL';
  readonly processedItems: number;
  readonly failedItems: number;
  readonly errorSummary: string | null;
  readonly startedAt: Date | null;
  readonly completedAt: Date | null;
  readonly createdAt: Date;
}

export interface DiscoveredRecord {
  readonly externalId: string;
  readonly url: string;
  readonly metadata: GitRepositoryResourceMetadata;
  readonly lastDiscoveredAt: Date | null;
  readonly repositoryId: string | null;
}

export interface RepositoryRecord {
  readonly id: string;
  readonly integrationId: string;
  readonly externalId: string;
  readonly fullName: string;
  readonly description: string | null;
  readonly repositoryUrl: string;
  readonly defaultBranch: string | null;
  readonly visibility: 'PUBLIC' | 'INTERNAL' | 'PRIVATE';
  readonly primaryLanguage: string | null;
  readonly branches: readonly {
    readonly name: string;
    readonly headCommitSha: string | null;
    readonly isDefault: boolean;
    readonly updatedAt: Date;
  }[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export type StartRunResult =
  | { readonly kind: 'started'; readonly run: SyncRunRecord }
  /** Another run of this connection is PENDING or RUNNING for the project. */
  | { readonly kind: 'busy' }
  /** The connection is not linked, disabled or has no active credential. */
  | { readonly kind: 'unavailable' };

export type SelectRepositoriesResult =
  | { readonly kind: 'selected'; readonly repositories: RepositoryRecord[] }
  /** Some ids were never discovered through this connection. */
  | { readonly kind: 'unknown'; readonly externalIds: string[] };

/**
 * Persistence of synchronization runs, discovered resources and the project's
 * repository selection. Requests and selections write their audit event in the same
 * transaction (fail-closed, ADR-0024). All queries are scoped to the project.
 */
export abstract class SyncRepository {
  abstract startRun(
    scope: ProjectScope,
    connectionId: string,
    syncType: SyncType,
    audit: PrivilegedAudit,
  ): Promise<StartRunResult>;
  /** Closes a run that never reached the queue, so it does not block new runs. */
  abstract failUnqueuedRun(scope: ProjectScope, runId: string, errorCode: string): Promise<void>;
  abstract listRuns(scope: ProjectScope, connectionId: string): Promise<SyncRunRecord[]>;
  /** Completion time of the last COMPLETED or PARTIAL run, per connection of the project. */
  abstract lastSyncTimes(scope: ProjectScope): Promise<Map<string, Date>>;
  abstract listDiscovered(scope: ProjectScope, connectionId: string): Promise<DiscoveredRecord[]>;
  abstract listRepositories(scope: ProjectScope, connectionId: string): Promise<RepositoryRecord[]>;
  abstract selectRepositories(
    scope: ProjectScope,
    connectionId: string,
    externalIds: readonly string[],
    audit: PrivilegedAudit,
  ): Promise<SelectRepositoriesResult>;
}

const repositoryInclude = {
  branches: { orderBy: { name: 'asc' } },
} satisfies Prisma.RepositoryInclude;

type RepositoryRow = Prisma.RepositoryGetPayload<{ include: typeof repositoryInclude }>;

function toRepositoryRecord(row: RepositoryRow): RepositoryRecord {
  return {
    id: row.id,
    integrationId: row.integrationId,
    externalId: row.externalId,
    fullName: row.fullName,
    description: row.description,
    repositoryUrl: row.repositoryUrl,
    defaultBranch: row.defaultBranch,
    visibility: row.visibility,
    primaryLanguage: row.primaryLanguage,
    branches: row.branches.map((branch) => ({
      name: branch.name,
      headCommitSha: branch.headCommitSha,
      isDefault: branch.isDefault,
      updatedAt: branch.updatedAt,
    })),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function auditData(
  audit: PrivilegedAudit,
  scope: ProjectScope,
  connectionId: string,
): Prisma.AuditEventUncheckedCreateInput {
  return toAuditEventData({
    ...audit,
    organizationId: scope.organizationId,
    projectId: scope.projectId,
    resourceType: CONNECTION_AUDIT_RESOURCE,
    resourceId: connectionId,
    result: 'SUCCESS',
  });
}

/** The connection is linked to the project, enabled there and not deleted. */
function linkedIntegration(scope: ProjectScope, connectionId: string) {
  return {
    id: connectionId,
    organizationId: scope.organizationId,
    deletedAt: null,
    projectIntegrations: { some: { projectId: scope.projectId } },
  } satisfies Prisma.IntegrationWhereInput;
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

@Injectable()
export class PrismaSyncRepository extends SyncRepository {
  private readonly logger = new Logger(PrismaSyncRepository.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async startRun(
    scope: ProjectScope,
    connectionId: string,
    syncType: SyncType,
    audit: PrivilegedAudit,
  ): Promise<StartRunResult> {
    try {
      return await this.prisma.client.$transaction(async (tx) => {
        const usable = await tx.integration.count({
          where: {
            ...linkedIntegration(scope, connectionId),
            status: { not: 'DISABLED' },
            credentials: { some: { revokedAt: null } },
            projectIntegrations: { some: { projectId: scope.projectId, enabled: true } },
          },
        });
        if (usable === 0) return { kind: 'unavailable' };

        const now = new Date();
        // A worker that died or a job that was lost must not block the connection forever.
        await tx.integrationSyncRun.updateMany({
          where: {
            projectId: scope.projectId,
            integrationId: connectionId,
            status: { in: ['PENDING', 'RUNNING'] },
            createdAt: { lt: new Date(now.getTime() - STALE_SYNC_RUN_MS) },
          },
          data: { status: 'FAILED', errorSummary: STALE_SYNC_RUN_CODE, completedAt: now },
        });
        const run = await tx.integrationSyncRun.create({
          data: {
            organizationId: scope.organizationId,
            projectId: scope.projectId,
            integrationId: connectionId,
            syncType,
            status: 'PENDING',
          },
        });
        await tx.auditEvent.create({ data: auditData(audit, scope, connectionId) });
        return { kind: 'started', run };
      });
    } catch (error) {
      // `integration_sync_runs_active_key`: one PENDING/RUNNING run per project and connection.
      if (isUniqueViolation(error)) return { kind: 'busy' };
      throw error;
    }
  }

  async failUnqueuedRun(scope: ProjectScope, runId: string, errorCode: string): Promise<void> {
    await this.prisma.client.integrationSyncRun.updateMany({
      where: {
        id: runId,
        organizationId: scope.organizationId,
        projectId: scope.projectId,
        status: 'PENDING',
      },
      data: { status: 'FAILED', errorSummary: errorCode, completedAt: new Date() },
    });
  }

  async listRuns(scope: ProjectScope, connectionId: string): Promise<SyncRunRecord[]> {
    return this.prisma.client.integrationSyncRun.findMany({
      where: {
        organizationId: scope.organizationId,
        projectId: scope.projectId,
        integrationId: connectionId,
      },
      orderBy: { createdAt: 'desc' },
      take: SYNC_RUN_HISTORY_LIMIT,
    });
  }

  async lastSyncTimes(scope: ProjectScope): Promise<Map<string, Date>> {
    const rows = await this.prisma.client.integrationSyncRun.groupBy({
      by: ['integrationId'],
      where: {
        organizationId: scope.organizationId,
        projectId: scope.projectId,
        status: { in: ['COMPLETED', 'PARTIAL'] },
      },
      _max: { completedAt: true },
    });
    const times = new Map<string, Date>();
    for (const row of rows) {
      if (row._max.completedAt) times.set(row.integrationId, row._max.completedAt);
    }
    return times;
  }

  async listDiscovered(scope: ProjectScope, connectionId: string): Promise<DiscoveredRecord[]> {
    const [resources, repositories] = await Promise.all([
      this.prisma.client.integrationResource.findMany({
        where: {
          organizationId: scope.organizationId,
          integrationId: connectionId,
          resourceType: GIT_REPOSITORY_RESOURCE_TYPE,
          integration: linkedIntegration(scope, connectionId),
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.client.repository.findMany({
        where: { projectId: scope.projectId, integrationId: connectionId },
        select: { id: true, externalId: true },
      }),
    ]);
    const selected = new Map(repositories.map((row) => [row.externalId, row.id]));
    const records: DiscoveredRecord[] = [];
    for (const resource of resources) {
      const metadata = gitRepositoryResourceMetadataSchema.safeParse(resource.metadata);
      if (!metadata.success) {
        this.logger.warn({ resourceId: resource.id }, 'Skipping resource with invalid metadata');
        continue;
      }
      records.push({
        externalId: resource.externalId,
        url: resource.externalUrl ?? '',
        metadata: metadata.data,
        lastDiscoveredAt: resource.lastDiscoveredAt,
        repositoryId: selected.get(resource.externalId) ?? null,
      });
    }
    return records;
  }

  async listRepositories(scope: ProjectScope, connectionId: string): Promise<RepositoryRecord[]> {
    return this.findRepositories(this.prisma.client, scope, connectionId);
  }

  async selectRepositories(
    scope: ProjectScope,
    connectionId: string,
    externalIds: readonly string[],
    audit: PrivilegedAudit,
  ): Promise<SelectRepositoriesResult> {
    return this.prisma.client.$transaction(async (tx) => {
      const resources = await tx.integrationResource.findMany({
        where: {
          organizationId: scope.organizationId,
          integrationId: connectionId,
          resourceType: GIT_REPOSITORY_RESOURCE_TYPE,
          externalId: { in: [...externalIds] },
          integration: linkedIntegration(scope, connectionId),
        },
      });
      const usable = new Map<string, { url: string; metadata: GitRepositoryResourceMetadata }>();
      for (const resource of resources) {
        const metadata = gitRepositoryResourceMetadataSchema.safeParse(resource.metadata);
        if (metadata.success && resource.externalUrl) {
          usable.set(resource.externalId, { url: resource.externalUrl, metadata: metadata.data });
        }
      }
      const unknown = externalIds.filter((id) => !usable.has(id));
      if (unknown.length > 0) return { kind: 'unknown', externalIds: unknown };

      const existing = await tx.repository.findMany({
        where: { projectId: scope.projectId, integrationId: connectionId },
        select: { id: true, externalId: true },
      });
      const wanted = new Set(externalIds);
      const removed = existing.filter((row) => !wanted.has(row.externalId));
      const kept = new Set(existing.map((row) => row.externalId));
      const added = externalIds.filter((id) => !kept.has(id));

      if (removed.length > 0) {
        // Removes the project's mirror (repository and branches), never data at the provider.
        await tx.repository.deleteMany({ where: { id: { in: removed.map((row) => row.id) } } });
      }
      const additions = added.flatMap((externalId) => {
        const resource = usable.get(externalId);
        if (!resource) return [];
        const { url, metadata } = resource;
        return [
          {
            organizationId: scope.organizationId,
            projectId: scope.projectId,
            integrationId: connectionId,
            externalId,
            name: metadata.name,
            fullName: metadata.fullName,
            description: metadata.description,
            repositoryUrl: url,
            defaultBranch: metadata.defaultBranch,
            primaryLanguage: metadata.primaryLanguage,
            visibility: metadata.visibility,
          },
        ];
      });
      if (additions.length > 0) {
        await tx.repository.createMany({ data: additions });
      }
      await tx.auditEvent.create({
        data: auditData(
          {
            ...audit,
            metadata: {
              ...audit.metadata,
              added: added.length,
              removed: removed.length,
              selected: externalIds.length,
            },
          },
          scope,
          connectionId,
        ),
      });
      return {
        kind: 'selected',
        repositories: await this.findRepositories(tx, scope, connectionId),
      };
    });
  }

  private async findRepositories(
    client: Prisma.TransactionClient,
    scope: ProjectScope,
    connectionId: string,
  ): Promise<RepositoryRecord[]> {
    const rows = await client.repository.findMany({
      where: {
        organizationId: scope.organizationId,
        projectId: scope.projectId,
        integrationId: connectionId,
      },
      include: repositoryInclude,
      orderBy: { fullName: 'asc' },
    });
    return rows.map(toRepositoryRecord);
  }
}
