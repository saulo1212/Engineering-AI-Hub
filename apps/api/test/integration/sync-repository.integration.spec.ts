import { randomUUID } from 'node:crypto';
import { GIT_REPOSITORY_RESOURCE_TYPE } from '@eah/contracts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import {
  PrismaConnectionRepository,
  type PrivilegedAudit,
  type ProjectScope,
} from '../../src/integrations/connections/connection.repository.js';
import {
  PrismaSyncRepository,
  STALE_SYNC_RUN_CODE,
  STALE_SYNC_RUN_MS,
} from '../../src/integrations/sync/sync.repository.js';
import {
  integrationConfig,
  loadSeedIds,
  type SeedIds,
  uniqueSuffix,
} from './support/integration-context.js';

describe('PrismaSyncRepository (integration)', () => {
  let prisma: PrismaService;
  let ids: SeedIds;
  let connections: PrismaConnectionRepository;
  let repository: PrismaSyncRepository;
  let scope: ProjectScope;

  const audit = (action: string, userId = ids.userAdmin): PrivilegedAudit => ({
    action,
    correlationId: `it-${uniqueSuffix()}`,
    userId,
    metadata: { provider: 'GITHUB' },
  });

  async function createConnection(): Promise<string> {
    const created = await connections.create(
      scope,
      {
        provider: 'GITHUB',
        name: `GitHub ${uniqueSuffix()}`,
        description: null,
        baseUrl: null,
        secretProvider: 'env',
        secretReference: 'EAH_SECRET_GITHUB_SANDBOX',
        createdBy: ids.userAdmin,
      },
      audit('integration.connection.create'),
    );
    return created.id;
  }

  /** What a discovery run of the worker stores. */
  async function discover(connectionId: string, fullNames: string[]): Promise<string[]> {
    const externalIds: string[] = [];
    for (const fullName of fullNames) {
      const externalId = `${uniqueSuffix()}`;
      const [owner = '', name = ''] = fullName.split('/');
      await prisma.client.integrationResource.create({
        data: {
          organizationId: ids.orgDemo,
          integrationId: connectionId,
          resourceType: GIT_REPOSITORY_RESOURCE_TYPE,
          externalId,
          name: fullName,
          externalUrl: `https://github.com/${fullName}`,
          lastDiscoveredAt: new Date(),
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
        },
      });
      externalIds.push(externalId);
    }
    return externalIds;
  }

  beforeAll(async () => {
    prisma = new PrismaService(integrationConfig());
    ids = await loadSeedIds(prisma.client);
    connections = new PrismaConnectionRepository(prisma);
    repository = new PrismaSyncRepository(prisma);
    scope = { organizationId: ids.orgDemo, projectId: ids.projectSitesDiag };
  });

  afterAll(async () => {
    await prisma.onApplicationShutdown();
  });

  it('creates a PENDING run with its audit event, one active run at a time', async () => {
    const connectionId = await createConnection();
    const first = await repository.startRun(
      scope,
      connectionId,
      'DISCOVERY',
      audit('integration.sync.request'),
    );
    expect(first).toMatchObject({ kind: 'started', run: { status: 'PENDING' } });
    expect(
      await prisma.client.auditEvent.count({
        where: { resourceId: connectionId, action: 'integration.sync.request' },
      }),
    ).toBe(1);

    // The partial unique index rejects a second active run (concurrent requests too).
    const concurrent = await Promise.all([
      repository.startRun(scope, connectionId, 'DISCOVERY', audit('integration.sync.request')),
      repository.startRun(scope, connectionId, 'INCREMENTAL', audit('integration.sync.request')),
    ]);
    expect(concurrent).toEqual([{ kind: 'busy' }, { kind: 'busy' }]);
    expect(
      await prisma.client.integrationSyncRun.count({ where: { integrationId: connectionId } }),
    ).toBe(1);

    if (first.kind !== 'started') throw new Error('run not started');
    await repository.failUnqueuedRun(scope, first.run.id, 'enqueue_failed');
    expect(
      await repository.startRun(
        scope,
        connectionId,
        'DISCOVERY',
        audit('integration.sync.request'),
      ),
    ).toMatchObject({ kind: 'started' });
    const runs = await repository.listRuns(scope, connectionId);
    expect(runs.map((run) => run.status)).toEqual(['PENDING', 'FAILED']);
    expect(runs[1]?.errorSummary).toBe('enqueue_failed');
  });

  it('closes abandoned runs so they do not block the connection forever', async () => {
    const connectionId = await createConnection();
    const stale = await prisma.client.integrationSyncRun.create({
      data: {
        organizationId: ids.orgDemo,
        projectId: ids.projectSitesDiag,
        integrationId: connectionId,
        syncType: 'DISCOVERY',
        status: 'RUNNING',
        createdAt: new Date(Date.now() - STALE_SYNC_RUN_MS - 60_000),
      },
    });
    expect(
      await repository.startRun(
        scope,
        connectionId,
        'DISCOVERY',
        audit('integration.sync.request'),
      ),
    ).toMatchObject({ kind: 'started' });
    expect(
      await prisma.client.integrationSyncRun.findUnique({ where: { id: stale.id } }),
    ).toMatchObject({ status: 'FAILED', errorSummary: STALE_SYNC_RUN_CODE });
  });

  it('reports the completion time of the last successful run per connection', async () => {
    const connectionId = await createConnection();
    const finished = (status: 'COMPLETED' | 'PARTIAL' | 'FAILED', completedAt: Date) =>
      prisma.client.integrationSyncRun.create({
        data: {
          organizationId: ids.orgDemo,
          projectId: ids.projectSitesDiag,
          integrationId: connectionId,
          syncType: 'INCREMENTAL',
          status,
          completedAt,
        },
      });
    await finished('COMPLETED', new Date('2026-12-01T10:00:00Z'));
    await finished('PARTIAL', new Date('2026-12-02T10:00:00Z'));
    await finished('FAILED', new Date('2026-12-03T10:00:00Z'));

    const times = await repository.lastSyncTimes(scope);
    expect(times.get(connectionId)?.toISOString()).toBe('2026-12-02T10:00:00.000Z');
    const portal = await repository.lastSyncTimes({
      organizationId: ids.orgDemo,
      projectId: ids.projectPortal,
    });
    expect(portal.has(connectionId)).toBe(false);
  });

  it('refuses disabled connections and rolls back when the audit event fails', async () => {
    const connectionId = await createConnection();
    await expect(
      repository.startRun(
        scope,
        connectionId,
        'DISCOVERY',
        audit('integration.sync.request', randomUUID()),
      ),
    ).rejects.toThrow();
    expect(
      await prisma.client.integrationSyncRun.count({ where: { integrationId: connectionId } }),
    ).toBe(0);

    await connections.setDisabled(
      scope,
      connectionId,
      true,
      audit('integration.connection.disable'),
    );
    expect(
      await repository.startRun(
        scope,
        connectionId,
        'DISCOVERY',
        audit('integration.sync.request'),
      ),
    ).toEqual({ kind: 'unavailable' });
    expect(
      await repository.startRun(
        { organizationId: ids.orgDemo, projectId: ids.projectPortal },
        connectionId,
        'DISCOVERY',
        audit('integration.sync.request'),
      ),
    ).toEqual({ kind: 'unavailable' });
  });

  it('replaces the repository selection from discovered resources only', async () => {
    const connectionId = await createConnection();
    const [api, web, docs] = await discover(connectionId, [
      'eah-sandbox/api',
      'eah-sandbox/web',
      'eah-sandbox/docs',
    ]);
    if (!api || !web || !docs) throw new Error('resources not created');

    const first = await repository.selectRepositories(
      scope,
      connectionId,
      [api, web],
      audit('integration.repositories.select'),
    );
    expect(first.kind === 'selected' && first.repositories.map((repo) => repo.fullName)).toEqual([
      'eah-sandbox/api',
      'eah-sandbox/web',
    ]);
    const webRow = await prisma.client.repository.findFirstOrThrow({
      where: { integrationId: connectionId, externalId: web },
    });
    await prisma.client.repositoryBranch.create({
      data: {
        repositoryId: webRow.id,
        name: 'main',
        headCommitSha: 'a'.repeat(40),
        isDefault: true,
      },
    });

    const second = await repository.selectRepositories(
      scope,
      connectionId,
      [api, docs],
      audit('integration.repositories.select'),
    );
    expect(second.kind === 'selected' && second.repositories.map((repo) => repo.fullName)).toEqual([
      'eah-sandbox/api',
      'eah-sandbox/docs',
    ]);
    // Deselected repositories lose their mirrored branches too.
    expect(await prisma.client.repositoryBranch.count({ where: { repositoryId: webRow.id } })).toBe(
      0,
    );

    const discovered = await repository.listDiscovered(scope, connectionId);
    expect(discovered.filter((item) => item.repositoryId !== null)).toHaveLength(2);
    const events = await prisma.client.auditEvent.findMany({
      where: { resourceId: connectionId, action: 'integration.repositories.select' },
      orderBy: { createdAt: 'asc' },
    });
    expect(events.map((event) => event.metadata)).toEqual([
      expect.objectContaining({ added: 2, removed: 0, selected: 2 }),
      expect.objectContaining({ added: 1, removed: 1, selected: 2 }),
    ]);
  });

  it('rejects unknown repositories without changing the selection', async () => {
    const connectionId = await createConnection();
    const [api] = await discover(connectionId, ['eah-sandbox/api']);
    if (!api) throw new Error('resource not created');
    const result = await repository.selectRepositories(
      scope,
      connectionId,
      [api, 'never-discovered'],
      audit('integration.repositories.select'),
    );
    expect(result).toEqual({ kind: 'unknown', externalIds: ['never-discovered'] });
    expect(await repository.listRepositories(scope, connectionId)).toEqual([]);

    // Resources of the connection are invisible from a project it is not linked to.
    const portal = { organizationId: ids.orgDemo, projectId: ids.projectPortal };
    expect(await repository.listDiscovered(portal, connectionId)).toEqual([]);
    expect(
      await repository.selectRepositories(
        portal,
        connectionId,
        [api],
        audit('integration.repositories.select'),
      ),
    ).toEqual({ kind: 'unknown', externalIds: [api] });
  });
});
