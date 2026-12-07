import { randomUUID } from 'node:crypto';
import {
  type BranchSummary,
  ConnectorError,
  type GitRepositoryConnector,
  type RepositorySummary,
} from '@eah/connectors';
import { GIT_REPOSITORY_RESOURCE_TYPE, type IntegrationSyncJobPayload } from '@eah/contracts';
import { createPrismaClient, type PrismaClient } from '@eah/database';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createLogger } from '../../src/logger.js';
import { PrismaSyncStore } from '../../src/sync/prisma-sync-store.js';
import { IntegrationSyncProcessor } from '../../src/sync/sync-processor.js';
import type { ClaimedRun } from '../../src/sync/sync-store.js';
import { resolveTestDatabase } from './support/test-database.js';

const logger = createLogger({ LOG_LEVEL: 'silent', NODE_ENV: 'test' });
const SHA = (char: string) => char.repeat(40);

function summary(externalId: string, fullName: string, defaultBranch = 'main'): RepositorySummary {
  const [owner = '', name = ''] = fullName.split('/');
  return {
    externalId,
    owner,
    name,
    fullName,
    description: 'Repositório sintético',
    url: `https://github.com/${fullName}`,
    defaultBranch,
    visibility: 'PRIVATE',
    primaryLanguage: 'TypeScript',
    archived: false,
  };
}

const branch = (name: string, sha: string): BranchSummary => ({
  name,
  headCommitSha: sha,
  protected: false,
});

describe('PrismaSyncStore (integration)', () => {
  let prisma: PrismaClient;
  let store: PrismaSyncStore;
  let organizationId: string;
  let projectId: string;
  let otherProjectId: string;
  let userId: string;

  /** A GitHub connection linked to the project, as the API creates it. */
  async function createConnection(): Promise<{ integrationId: string; credentialId: string }> {
    const integration = await prisma.integration.create({
      data: {
        organizationId,
        provider: 'GITHUB',
        name: `Worker IT ${randomUUID().slice(0, 8)}`,
        authenticationType: 'API_TOKEN',
        status: 'DISCONNECTED',
        credentials: {
          create: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
        },
      },
      include: { credentials: true },
    });
    await prisma.projectIntegration.create({
      data: { organizationId, projectId, integrationId: integration.id },
    });
    return { integrationId: integration.id, credentialId: integration.credentials[0]?.id ?? '' };
  }

  async function createRun(
    integrationId: string,
    syncType: 'DISCOVERY' | 'INCREMENTAL',
  ): Promise<IntegrationSyncJobPayload> {
    const run = await prisma.integrationSyncRun.create({
      data: { organizationId, projectId, integrationId, syncType },
    });
    return {
      syncRunId: run.id,
      organizationId,
      projectId,
      integrationId,
      requestedByUserId: userId,
      correlationId: `it-${randomUUID().slice(0, 8)}`,
    };
  }

  async function claim(payload: IntegrationSyncJobPayload): Promise<ClaimedRun> {
    const result = await store.claim(payload);
    if (result.kind !== 'claimed') throw new Error(`run not claimed: ${result.kind}`);
    return result.run;
  }

  beforeAll(async () => {
    prisma = createPrismaClient({ connectionString: resolveTestDatabase().url, maxConnections: 4 });
    store = new PrismaSyncStore(prisma);
    const organization = await prisma.organization.findUniqueOrThrow({ where: { slug: 'demo' } });
    organizationId = organization.id;
    const project = (slug: string) =>
      prisma.project.findUniqueOrThrow({
        where: { organizationId_slug: { organizationId, slug } },
      });
    projectId = (await project('sites-diag')).id;
    otherProjectId = (await project('portal-interno')).id;
    userId = (await prisma.user.findUniqueOrThrow({ where: { email: 'admin@demo.example.com' } }))
      .id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('claims a pending run with the credential reference and revalidates the connection', async () => {
    const { integrationId, credentialId } = await createConnection();
    const payload = await createRun(integrationId, 'DISCOVERY');

    const run = await claim(payload);
    expect(run).toMatchObject({
      credentialId,
      syncType: 'DISCOVERY',
      target: {
        provider: 'GITHUB',
        baseUrl: null,
        credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
      },
    });
    const stored = await prisma.integrationSyncRun.findUniqueOrThrow({
      where: { id: payload.syncRunId },
    });
    expect(stored.status).toBe('RUNNING');
    expect(stored.startedAt).toBeInstanceOf(Date);

    // A retried job reclaims its RUNNING run; a payload pointing elsewhere is ignored.
    expect((await store.claim(payload)).kind).toBe('claimed');
    expect(await store.claim({ ...payload, projectId: otherProjectId })).toEqual({ kind: 'skip' });

    await store.finish(
      run.runId,
      'COMPLETED',
      { processedItems: 0, failedItems: 0, checkpoint: run.checkpoint },
      null,
    );
    // Disabled after the request: the run is cancelled before any provider call.
    const second = await createRun(integrationId, 'DISCOVERY');
    await prisma.integration.update({ where: { id: integrationId }, data: { status: 'DISABLED' } });
    const unusable = await store.claim(second);
    expect(unusable).toEqual({
      kind: 'unusable',
      runId: second.syncRunId,
      reason: 'connection_unavailable',
    });
    await store.cancel(second.syncRunId, 'connection_unavailable');
    expect(
      await prisma.integrationSyncRun.findUniqueOrThrow({ where: { id: second.syncRunId } }),
    ).toMatchObject({ status: 'CANCELLED', errorSummary: 'connection_unavailable' });
    expect(await store.claim(second)).toEqual({ kind: 'skip' });
  });

  it('upserts discovered repositories idempotently and forgets those no longer visible', async () => {
    const { integrationId } = await createConnection();
    const run = await claim(await createRun(integrationId, 'DISCOVERY'));
    const api = summary(`${randomUUID()}`, 'eah-sandbox/api');
    const web = summary(`${randomUUID()}`, 'eah-sandbox/web');

    await store.saveDiscovered(run, [api, web], true);
    await store.saveDiscovered(run, [api, web], true);
    const where = { integrationId, resourceType: GIT_REPOSITORY_RESOURCE_TYPE };
    expect(await prisma.integrationResource.count({ where })).toBe(2);

    // Truncated listing: nothing is removed.
    await store.saveDiscovered(run, [api], false);
    expect(await prisma.integrationResource.count({ where })).toBe(2);
    // Complete listing without `web`: access was revoked at the provider.
    await store.saveDiscovered(run, [{ ...api, description: 'Atualizado' }], true);
    const remaining = await prisma.integrationResource.findMany({ where });
    expect(remaining.map((resource) => resource.externalId)).toEqual([api.externalId]);
    expect(remaining[0]?.metadata).toMatchObject({
      description: 'Atualizado',
      fullName: 'eah-sandbox/api',
    });
  });

  it('mirrors branch heads, reporting only what changed', async () => {
    const { integrationId } = await createConnection();
    const run = await claim(await createRun(integrationId, 'INCREMENTAL'));
    const externalId = randomUUID();
    const repository = await prisma.repository.create({
      data: {
        organizationId,
        projectId,
        integrationId,
        externalId,
        name: 'api',
        fullName: 'eah-sandbox/api',
        repositoryUrl: 'https://github.com/eah-sandbox/api',
        visibility: 'PRIVATE',
      },
    });
    const snapshot = summary(externalId, 'eah-sandbox/api');

    expect(
      await store.applySnapshot(
        run,
        repository.id,
        snapshot,
        [branch('main', SHA('a')), branch('feature/x', SHA('b'))],
        true,
      ),
    ).toEqual({ added: 2, updated: 0, removed: 0 });
    expect(
      await store.applySnapshot(
        run,
        repository.id,
        snapshot,
        [branch('main', SHA('a')), branch('feature/x', SHA('b'))],
        true,
      ),
    ).toEqual({ added: 0, updated: 0, removed: 0 });
    // Incomplete listing: `feature/x` is kept.
    expect(
      await store.applySnapshot(run, repository.id, snapshot, [branch('main', SHA('c'))], false),
    ).toEqual({ added: 0, updated: 1, removed: 0 });
    expect(
      await store.applySnapshot(run, repository.id, snapshot, [branch('main', SHA('c'))], true),
    ).toEqual({ added: 0, updated: 0, removed: 1 });

    const branches = await prisma.repositoryBranch.findMany({
      where: { repositoryId: repository.id },
    });
    expect(branches).toEqual([
      expect.objectContaining({ name: 'main', headCommitSha: SHA('c'), isDefault: true }),
    ]);
    expect(
      await prisma.repository.findUniqueOrThrow({ where: { id: repository.id } }),
    ).toMatchObject({ defaultBranch: 'main', description: 'Repositório sintético' });
  });

  it('never overwrites a run closed elsewhere, nor the status of a rotated credential', async () => {
    const { integrationId } = await createConnection();
    const run = await claim(await createRun(integrationId, 'DISCOVERY'));
    const progress = { processedItems: 1, failedItems: 0, checkpoint: run.checkpoint };

    await prisma.integrationSyncRun.update({
      where: { id: run.runId },
      data: { status: 'FAILED', errorSummary: 'stale' },
    });
    expect(await store.saveProgress(run.runId, progress)).toBe(false);
    expect(await store.finish(run.runId, 'COMPLETED', progress, null)).toBe(false);
    expect(
      await prisma.integrationSyncRun.findUniqueOrThrow({ where: { id: run.runId } }),
    ).toMatchObject({ status: 'FAILED', errorSummary: 'stale' });

    await prisma.integrationCredential.updateMany({
      where: { integrationId },
      data: { revokedAt: new Date() },
    });
    await store.recordConnectionOutcome(run, { ok: false, errorCode: 'authentication' });
    expect(
      await prisma.integration.findUniqueOrThrow({ where: { id: integrationId } }),
    ).toMatchObject({ status: 'DISCONNECTED', lastErrorCode: null });
  });

  it('runs discovery and incremental synchronization end to end with a simulated provider', async () => {
    const { integrationId } = await createConnection();
    const api = summary(randomUUID(), 'eah-sandbox/api');
    const gone = summary(randomUUID(), 'eah-sandbox/gone');
    const unused = async (): Promise<never> => {
      throw new Error('not used');
    };
    const connector: GitRepositoryConnector = {
      provider: 'GITHUB',
      validateConnection: unused,
      healthCheck: unused,
      listCommits: unused,
      listTree: unused,
      listDocuments: unused,
      readFile: unused,
      listRepositories: async () => [api, gone],
      getRepository: async (ref) => {
        if (ref.name === 'api') return api;
        throw new ConnectorError('not_found', 'Not found.');
      },
      listBranches: async () => [branch('main', SHA('d'))],
    };
    const processor = new IntegrationSyncProcessor({
      store,
      createConnector: async () => connector,
      logger,
    });
    const job = (payload: IntegrationSyncJobPayload) => ({
      id: payload.syncRunId,
      data: payload,
      attemptsMade: 0,
      maxAttempts: 3,
    });

    const discovery = await createRun(integrationId, 'DISCOVERY');
    expect(await processor.process(job(discovery))).toMatchObject({
      status: 'COMPLETED',
      processedItems: 2,
    });
    expect(
      await prisma.integration.findUniqueOrThrow({ where: { id: integrationId } }),
    ).toMatchObject({ status: 'CONNECTED', lastErrorCode: null });

    // Selection, as the API stores it from the discovered resources.
    for (const repository of [api, gone]) {
      await prisma.repository.create({
        data: {
          organizationId,
          projectId,
          integrationId,
          externalId: repository.externalId,
          name: repository.name,
          fullName: repository.fullName,
          repositoryUrl: repository.url,
          visibility: repository.visibility,
        },
      });
    }
    const incremental = await createRun(integrationId, 'INCREMENTAL');
    expect(await processor.process(job(incremental))).toMatchObject({
      status: 'PARTIAL',
      processedItems: 1,
      failedItems: 1,
    });
    const stored = await prisma.integrationSyncRun.findUniqueOrThrow({
      where: { id: incremental.syncRunId },
    });
    expect(stored).toMatchObject({ status: 'PARTIAL', errorSummary: 'not_found' });
    expect(stored.completedAt).toBeInstanceOf(Date);
    expect(stored.checkpoint).toMatchObject({ changedBranches: 1 });
    const apiRow = await prisma.repository.findFirstOrThrow({
      where: { integrationId, externalId: api.externalId },
      include: { branches: true },
    });
    expect(apiRow.branches).toEqual([
      expect.objectContaining({ name: 'main', headCommitSha: SHA('d'), isDefault: true }),
    ]);
  });
});
