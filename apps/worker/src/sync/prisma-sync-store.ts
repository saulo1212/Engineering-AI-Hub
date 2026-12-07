import type { BranchSummary, RepositorySummary } from '@eah/connectors';
import {
  GIT_REPOSITORY_RESOURCE_TYPE,
  type GitRepositoryResourceMetadata,
  type IntegrationSyncJobPayload,
} from '@eah/contracts';
import type { PrismaClient } from '@eah/database';
import {
  type BranchChanges,
  type ClaimedRun,
  type ClaimResult,
  type ConnectionOutcome,
  EMPTY_CHECKPOINT,
  type FinalRunStatus,
  type RunProgress,
  type SelectedRepository,
  type SyncStore,
  syncCheckpointSchema,
  type UnusableReason,
} from './sync-store.js';

const ACTIVE_RUN_STATUSES = ['PENDING', 'RUNNING'] as const;
/** Snapshot writes touch up to 100 branches; allow more than Prisma's 5 s default. */
const SNAPSHOT_TRANSACTION_TIMEOUT_MS = 30_000;

/** PostgreSQL adapter of the worker's synchronization port. */
export class PrismaSyncStore implements SyncStore {
  constructor(private readonly prisma: PrismaClient) {}

  async claim(payload: IntegrationSyncJobPayload): Promise<ClaimResult> {
    const run = await this.prisma.integrationSyncRun.findFirst({
      where: {
        id: payload.syncRunId,
        organizationId: payload.organizationId,
        projectId: payload.projectId,
        integrationId: payload.integrationId,
        status: { in: [...ACTIVE_RUN_STATUSES] },
      },
    });
    if (!run) return { kind: 'skip' };

    // Revalidated at processing time: the connection may have changed since the request.
    const [integration, activeProjects] = await Promise.all([
      this.prisma.integration.findFirst({
        where: {
          id: run.integrationId,
          organizationId: run.organizationId,
          deletedAt: null,
          status: { not: 'DISABLED' },
          projectIntegrations: { some: { projectId: run.projectId, enabled: true } },
        },
        include: { credentials: { where: { revokedAt: null }, take: 1 } },
      }),
      this.prisma.project.count({
        where: {
          id: run.projectId,
          organizationId: run.organizationId,
          status: 'ACTIVE',
          deletedAt: null,
        },
      }),
    ]);
    const credential = integration?.credentials[0];
    if (!integration || !credential || activeProjects === 0) {
      return { kind: 'unusable', runId: run.id, reason: 'connection_unavailable' };
    }
    if (integration.provider !== 'GITHUB') {
      return { kind: 'unusable', runId: run.id, reason: 'unsupported_provider' };
    }

    const { count } = await this.prisma.integrationSyncRun.updateMany({
      where: { id: run.id, status: { in: [...ACTIVE_RUN_STATUSES] } },
      data: { status: 'RUNNING', startedAt: run.startedAt ?? new Date() },
    });
    if (count === 0) return { kind: 'skip' };

    const checkpoint = syncCheckpointSchema.safeParse(run.checkpoint ?? {});
    return {
      kind: 'claimed',
      run: {
        runId: run.id,
        organizationId: run.organizationId,
        projectId: run.projectId,
        integrationId: run.integrationId,
        syncType: run.syncType,
        processedItems: run.processedItems,
        failedItems: run.failedItems,
        checkpoint: checkpoint.success ? checkpoint.data : EMPTY_CHECKPOINT,
        credentialId: credential.id,
        target: {
          provider: integration.provider,
          baseUrl: integration.baseUrl,
          credential: {
            secretProvider: credential.secretProvider,
            secretReference: credential.secretReference,
          },
        },
      },
    };
  }

  async cancel(runId: string, reason: UnusableReason): Promise<void> {
    await this.prisma.integrationSyncRun.updateMany({
      where: { id: runId, status: { in: [...ACTIVE_RUN_STATUSES] } },
      data: { status: 'CANCELLED', errorSummary: reason, completedAt: new Date() },
    });
  }

  async saveProgress(runId: string, progress: RunProgress): Promise<boolean> {
    const { count } = await this.prisma.integrationSyncRun.updateMany({
      where: { id: runId, status: 'RUNNING' },
      data: {
        processedItems: progress.processedItems,
        failedItems: progress.failedItems,
        checkpoint: progress.checkpoint,
      },
    });
    return count > 0;
  }

  async finish(
    runId: string,
    status: FinalRunStatus,
    progress: RunProgress,
    errorCode: string | null,
  ): Promise<boolean> {
    const { count } = await this.prisma.integrationSyncRun.updateMany({
      where: { id: runId, status: 'RUNNING' },
      data: {
        status,
        processedItems: progress.processedItems,
        failedItems: progress.failedItems,
        checkpoint: progress.checkpoint,
        errorSummary: errorCode,
        completedAt: new Date(),
      },
    });
    return count > 0;
  }

  async saveDiscovered(
    run: ClaimedRun,
    repositories: readonly RepositorySummary[],
    complete: boolean,
  ): Promise<void> {
    const discoveredAt = new Date();
    // Upserts are idempotent: a retried discovery converges to the same rows.
    for (const repository of repositories) {
      const metadata = toResourceMetadata(repository);
      await this.prisma.integrationResource.upsert({
        where: {
          integrationId_resourceType_externalId: {
            integrationId: run.integrationId,
            resourceType: GIT_REPOSITORY_RESOURCE_TYPE,
            externalId: repository.externalId,
          },
        },
        create: {
          organizationId: run.organizationId,
          integrationId: run.integrationId,
          resourceType: GIT_REPOSITORY_RESOURCE_TYPE,
          externalId: repository.externalId,
          name: repository.fullName.slice(0, 255),
          externalUrl: repository.url,
          metadata,
          lastDiscoveredAt: discoveredAt,
        },
        update: {
          name: repository.fullName.slice(0, 255),
          externalUrl: repository.url,
          metadata,
          lastDiscoveredAt: discoveredAt,
        },
      });
    }
    if (complete) {
      // No longer visible to the credential: access was revoked at the provider.
      await this.prisma.integrationResource.deleteMany({
        where: {
          integrationId: run.integrationId,
          resourceType: GIT_REPOSITORY_RESOURCE_TYPE,
          externalId: { notIn: repositories.map((repository) => repository.externalId) },
        },
      });
    }
  }

  async listSelected(run: ClaimedRun): Promise<SelectedRepository[]> {
    return this.prisma.repository.findMany({
      where: {
        organizationId: run.organizationId,
        projectId: run.projectId,
        integrationId: run.integrationId,
      },
      select: { id: true, externalId: true, fullName: true },
      orderBy: { fullName: 'asc' },
    });
  }

  async applySnapshot(
    run: ClaimedRun,
    repositoryId: string,
    summary: RepositorySummary,
    branches: readonly BranchSummary[],
    complete: boolean,
  ): Promise<BranchChanges> {
    return this.prisma.$transaction(
      async (tx) => {
        const { count } = await tx.repository.updateMany({
          where: {
            id: repositoryId,
            projectId: run.projectId,
            integrationId: run.integrationId,
          },
          data: {
            name: summary.name.slice(0, 255),
            fullName: summary.fullName.slice(0, 512),
            description: summary.description,
            repositoryUrl: summary.url,
            defaultBranch: summary.defaultBranch,
            primaryLanguage: summary.primaryLanguage?.slice(0, 64) ?? null,
            visibility: summary.visibility,
          },
        });
        // Deselected while the run was in progress: nothing to mirror.
        if (count === 0) return { added: 0, updated: 0, removed: 0 };

        const existing = new Map(
          (await tx.repositoryBranch.findMany({ where: { repositoryId } })).map((branch) => [
            branch.name,
            branch,
          ]),
        );
        let added = 0;
        let updated = 0;
        for (const branch of branches) {
          const isDefault = branch.name === summary.defaultBranch;
          const current = existing.get(branch.name);
          if (!current) {
            await tx.repositoryBranch.create({
              data: {
                repositoryId,
                name: branch.name,
                headCommitSha: branch.headCommitSha,
                isDefault,
              },
            });
            added += 1;
          } else if (
            current.headCommitSha !== branch.headCommitSha ||
            current.isDefault !== isDefault
          ) {
            await tx.repositoryBranch.update({
              where: { id: current.id },
              data: { headCommitSha: branch.headCommitSha, isDefault },
            });
            updated += 1;
          }
        }
        let removed = 0;
        if (complete) {
          const names = new Set(branches.map((branch) => branch.name));
          const gone = [...existing.values()].filter((branch) => !names.has(branch.name));
          if (gone.length > 0) {
            ({ count: removed } = await tx.repositoryBranch.deleteMany({
              where: { id: { in: gone.map((branch) => branch.id) } },
            }));
          }
        }
        return { added, updated, removed };
      },
      { timeout: SNAPSHOT_TRANSACTION_TIMEOUT_MS },
    );
  }

  async recordConnectionOutcome(run: ClaimedRun, outcome: ConnectionOutcome): Promise<void> {
    await this.prisma.integration.updateMany({
      where: {
        id: run.integrationId,
        organizationId: run.organizationId,
        deletedAt: null,
        status: { not: 'DISABLED' },
        credentials: { some: { id: run.credentialId, revokedAt: null } },
      },
      data: outcome.ok
        ? { status: 'CONNECTED', lastHealthCheckAt: new Date(), lastErrorCode: null }
        : { status: 'ERROR', lastHealthCheckAt: new Date(), lastErrorCode: outcome.errorCode },
    });
  }
}

function toResourceMetadata(repository: RepositorySummary): GitRepositoryResourceMetadata {
  return {
    owner: repository.owner,
    name: repository.name,
    fullName: repository.fullName,
    description: repository.description?.slice(0, 2000) ?? null,
    defaultBranch: repository.defaultBranch || null,
    visibility: repository.visibility,
    primaryLanguage: repository.primaryLanguage?.slice(0, 64) ?? null,
    archived: repository.archived,
  };
}
