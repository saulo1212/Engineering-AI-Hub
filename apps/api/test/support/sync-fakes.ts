import type {
  GitRepositoryResourceMetadata,
  IntegrationSyncJobPayload,
  SyncType,
} from '@eah/contracts';
import type { AuditEntry } from '../../src/audit/audit.service.js';
import { IntegrationSyncQueue } from '../../src/infrastructure/queue/integration-sync-queue.js';
import type {
  PrivilegedAudit,
  ProjectScope,
} from '../../src/integrations/connections/connection.repository.js';
import {
  type DiscoveredRecord,
  type RepositoryRecord,
  type SelectRepositoriesResult,
  type StartRunResult,
  SyncRepository,
  type SyncRunRecord,
} from '../../src/integrations/sync/sync.repository.js';
import type { InMemoryConnectionRepository } from './fakes.js';

interface StoredRun extends SyncRunRecord {
  readonly organizationId: string;
  readonly projectId: string;
}

interface StoredRepository extends RepositoryRecord {
  readonly projectId: string;
}

/**
 * In-memory `SyncRepository` with the Prisma adapter's preconditions: one active run
 * per project and connection, usable connection required, audit written with the
 * change (`failAudit` simulates an audit-store failure).
 */
export class InMemorySyncRepository extends SyncRepository {
  readonly runs: StoredRun[] = [];
  readonly repositories: StoredRepository[] = [];
  /** Discovered resources by connection id. */
  readonly discovered = new Map<
    string,
    { externalId: string; url: string; metadata: GitRepositoryResourceMetadata }[]
  >();
  readonly audit: AuditEntry[] = [];
  failAudit = false;
  private sequence = 0;

  constructor(private readonly connections: InMemoryConnectionRepository) {
    super();
  }

  /** Test helper: what a DISCOVERY run of the worker would have stored. */
  discover(connectionId: string, fullNames: readonly string[]): void {
    this.discovered.set(
      connectionId,
      fullNames.map((fullName, index) => {
        const [owner = '', name = ''] = fullName.split('/');
        return {
          externalId: String(1000 + index),
          url: `https://github.com/${fullName}`,
          metadata: {
            owner,
            name,
            fullName,
            description: null,
            defaultBranch: 'main',
            visibility: 'PRIVATE',
            primaryLanguage: 'TypeScript',
            archived: false,
          },
        };
      }),
    );
  }

  async startRun(
    scope: ProjectScope,
    connectionId: string,
    syncType: SyncType,
    audit: PrivilegedAudit,
  ): Promise<StartRunResult> {
    const connection = await this.connections.findForProject(scope, connectionId);
    if (!connection || connection.status === 'DISABLED' || !connection.credential) {
      return { kind: 'unavailable' };
    }
    const active = this.runs.some(
      (run) =>
        run.projectId === scope.projectId &&
        run.integrationId === connectionId &&
        (run.status === 'PENDING' || run.status === 'RUNNING'),
    );
    if (active) return { kind: 'busy' };
    this.writeAudit(scope, connectionId, audit);
    const run: StoredRun = {
      id: this.nextId(),
      organizationId: scope.organizationId,
      projectId: scope.projectId,
      integrationId: connectionId,
      syncType,
      status: 'PENDING',
      processedItems: 0,
      failedItems: 0,
      errorSummary: null,
      startedAt: null,
      completedAt: null,
      createdAt: new Date(),
    };
    this.runs.push(run);
    return { kind: 'started', run };
  }

  async failUnqueuedRun(scope: ProjectScope, runId: string, errorCode: string): Promise<void> {
    const index = this.runs.findIndex(
      (run) => run.id === runId && run.projectId === scope.projectId && run.status === 'PENDING',
    );
    const run = this.runs[index];
    if (run) {
      this.runs[index] = {
        ...run,
        status: 'FAILED',
        errorSummary: errorCode,
        completedAt: new Date(),
      };
    }
  }

  async listRuns(scope: ProjectScope, connectionId: string): Promise<SyncRunRecord[]> {
    return this.runs
      .filter((run) => run.projectId === scope.projectId && run.integrationId === connectionId)
      .reverse();
  }

  async lastSyncTimes(scope: ProjectScope): Promise<Map<string, Date>> {
    const times = new Map<string, Date>();
    for (const run of this.runs) {
      if (run.projectId !== scope.projectId || !run.completedAt) continue;
      if (run.status !== 'COMPLETED' && run.status !== 'PARTIAL') continue;
      const current = times.get(run.integrationId);
      if (!current || current < run.completedAt) times.set(run.integrationId, run.completedAt);
    }
    return times;
  }

  /** Test helper: what the worker stores when a run finishes. */
  complete(runId: string, status: 'COMPLETED' | 'PARTIAL' | 'FAILED', completedAt = new Date()) {
    const index = this.runs.findIndex((run) => run.id === runId);
    const run = this.runs[index];
    if (!run) throw new Error('unknown run');
    this.runs[index] = { ...run, status, startedAt: run.createdAt, completedAt };
  }

  async listDiscovered(scope: ProjectScope, connectionId: string): Promise<DiscoveredRecord[]> {
    if (!(await this.connections.findForProject(scope, connectionId))) return [];
    return (this.discovered.get(connectionId) ?? []).map((resource) => ({
      ...resource,
      lastDiscoveredAt: new Date(),
      repositoryId:
        this.scoped(scope, connectionId).find((repo) => repo.externalId === resource.externalId)
          ?.id ?? null,
    }));
  }

  async listRepositories(scope: ProjectScope, connectionId: string): Promise<RepositoryRecord[]> {
    return this.scoped(scope, connectionId);
  }

  async selectRepositories(
    scope: ProjectScope,
    connectionId: string,
    externalIds: readonly string[],
    audit: PrivilegedAudit,
  ): Promise<SelectRepositoriesResult> {
    const resources = this.discovered.get(connectionId) ?? [];
    const unknown = externalIds.filter((id) => !resources.some((r) => r.externalId === id));
    if (unknown.length > 0) return { kind: 'unknown', externalIds: unknown };
    this.writeAudit(scope, connectionId, audit);
    const keep = this.repositories.filter(
      (repo) =>
        repo.projectId !== scope.projectId ||
        repo.integrationId !== connectionId ||
        externalIds.includes(repo.externalId),
    );
    this.repositories.splice(0, this.repositories.length, ...keep);
    for (const externalId of externalIds) {
      if (this.scoped(scope, connectionId).some((repo) => repo.externalId === externalId)) continue;
      const resource = resources.find((r) => r.externalId === externalId);
      if (!resource) continue;
      const now = new Date();
      this.repositories.push({
        id: this.nextId(),
        projectId: scope.projectId,
        integrationId: connectionId,
        externalId,
        fullName: resource.metadata.fullName,
        description: resource.metadata.description,
        repositoryUrl: resource.url,
        defaultBranch: resource.metadata.defaultBranch,
        visibility: resource.metadata.visibility,
        primaryLanguage: resource.metadata.primaryLanguage,
        branches: [],
        createdAt: now,
        updatedAt: now,
      });
    }
    return { kind: 'selected', repositories: this.scoped(scope, connectionId) };
  }

  private scoped(scope: ProjectScope, connectionId: string): StoredRepository[] {
    return this.repositories.filter(
      (repo) => repo.projectId === scope.projectId && repo.integrationId === connectionId,
    );
  }

  private writeAudit(scope: ProjectScope, connectionId: string, audit: PrivilegedAudit): void {
    if (this.failAudit) throw new Error('audit store unavailable');
    this.audit.push({
      ...audit,
      organizationId: scope.organizationId,
      projectId: scope.projectId,
      resourceType: 'integration',
      resourceId: connectionId,
      result: 'SUCCESS',
    });
  }

  private nextId(): string {
    this.sequence += 1;
    return `0190c000-0000-7000-8000-${this.sequence.toString(16).padStart(12, '0')}`;
  }
}

/** Records enqueued sync jobs; set `failing` to simulate Redis being down. */
export class RecordingSyncQueue extends IntegrationSyncQueue {
  readonly jobs: IntegrationSyncJobPayload[] = [];
  failing = false;

  async enqueue(payload: IntegrationSyncJobPayload): Promise<void> {
    if (this.failing) throw new Error('redis unavailable');
    this.jobs.push(payload);
  }
}
