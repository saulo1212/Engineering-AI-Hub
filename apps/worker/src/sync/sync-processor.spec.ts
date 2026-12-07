import {
  type BranchSummary,
  ConnectorError,
  type GitRepositoryConnector,
  type RepositoryRef,
  type RepositorySummary,
} from '@eah/connectors';
import type { IntegrationSyncJobPayload } from '@eah/contracts';
import type { Job } from 'bullmq';
import { UnrecoverableError } from 'bullmq';
import { describe, expect, it } from 'vitest';
import { createLogger } from '../logger.js';
import { createSyncJobHandler } from './sync-job-handler.js';
import { IntegrationSyncProcessor, InvalidSyncPayloadError } from './sync-processor.js';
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
  type UnusableReason,
} from './sync-store.js';

const logger = createLogger({ LOG_LEVEL: 'silent', NODE_ENV: 'test' });

const payload: IntegrationSyncJobPayload = {
  syncRunId: '0190b000-0000-7000-8000-000000000001',
  organizationId: '0190b000-0000-7000-8000-000000000002',
  projectId: '0190b000-0000-7000-8000-000000000003',
  integrationId: '0190b000-0000-7000-8000-000000000004',
  requestedByUserId: '0190b000-0000-7000-8000-000000000005',
  correlationId: 'corr-sync-0001',
};

function repository(externalId: string, fullName: string): RepositorySummary {
  const [owner = '', name = ''] = fullName.split('/');
  return {
    externalId,
    owner,
    name,
    fullName,
    description: null,
    url: `https://github.com/${fullName}`,
    defaultBranch: 'main',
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

/** In-memory SyncStore that records what the processor wrote. */
class MemoryStore implements SyncStore {
  claimResult: ClaimResult;
  selected: SelectedRepository[] = [];
  runOpen = true;
  readonly progress: RunProgress[] = [];
  readonly cancelled: UnusableReason[] = [];
  readonly finished: { status: FinalRunStatus; progress: RunProgress; errorCode: string | null }[] =
    [];
  readonly discovered: { repositories: readonly RepositorySummary[]; complete: boolean }[] = [];
  readonly snapshots: { repositoryId: string; branches: readonly BranchSummary[] }[] = [];
  readonly outcomes: ConnectionOutcome[] = [];

  constructor(run: Partial<ClaimedRun> = {}) {
    this.claimResult = { kind: 'claimed', run: claimedRun(run) };
  }

  async claim(): Promise<ClaimResult> {
    return this.claimResult;
  }
  async cancel(_runId: string, reason: UnusableReason): Promise<void> {
    this.cancelled.push(reason);
  }
  async saveProgress(_runId: string, progress: RunProgress): Promise<boolean> {
    if (!this.runOpen) return false;
    this.progress.push(progress);
    return true;
  }
  async finish(
    _runId: string,
    status: FinalRunStatus,
    progress: RunProgress,
    errorCode: string | null,
  ): Promise<boolean> {
    this.finished.push({ status, progress, errorCode });
    return true;
  }
  async saveDiscovered(
    _run: ClaimedRun,
    repositories: readonly RepositorySummary[],
    complete: boolean,
  ): Promise<void> {
    this.discovered.push({ repositories, complete });
  }
  async listSelected(): Promise<SelectedRepository[]> {
    return this.selected;
  }
  async applySnapshot(
    _run: ClaimedRun,
    repositoryId: string,
    _summary: RepositorySummary,
    branches: readonly BranchSummary[],
  ): Promise<BranchChanges> {
    this.snapshots.push({ repositoryId, branches });
    return { added: branches.length, updated: 0, removed: 0 };
  }
  async recordConnectionOutcome(_run: ClaimedRun, outcome: ConnectionOutcome): Promise<void> {
    this.outcomes.push(outcome);
  }
}

function claimedRun(overrides: Partial<ClaimedRun>): ClaimedRun {
  return {
    runId: payload.syncRunId,
    organizationId: payload.organizationId,
    projectId: payload.projectId,
    integrationId: payload.integrationId,
    syncType: 'INCREMENTAL',
    processedItems: 0,
    failedItems: 0,
    checkpoint: EMPTY_CHECKPOINT,
    credentialId: '0190b000-0000-7000-8000-0000000000c1',
    target: {
      provider: 'GITHUB',
      baseUrl: null,
      credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
    },
    ...overrides,
  };
}

type RepositoryBehaviour = RepositorySummary | ConnectorError;

/** Scripted read-only connector: repositories by full name, failures as ConnectorErrors. */
function fakeConnector(
  options: {
    repositories?: RepositorySummary[] | ConnectorError;
    byName?: Record<string, RepositoryBehaviour>;
    branches?: BranchSummary[];
  } = {},
): GitRepositoryConnector {
  const unexpected = async (): Promise<never> => {
    throw new Error('not used by synchronization');
  };
  return {
    provider: 'GITHUB',
    validateConnection: unexpected,
    healthCheck: unexpected,
    listCommits: unexpected,
    listTree: unexpected,
    listDocuments: unexpected,
    readFile: unexpected,
    listRepositories: async () => {
      if (options.repositories instanceof ConnectorError) throw options.repositories;
      return options.repositories ?? [];
    },
    getRepository: async (ref: RepositoryRef) => {
      const behaviour = options.byName?.[`${ref.owner}/${ref.name}`];
      if (!behaviour) throw new ConnectorError('not_found', 'Not found.');
      if (behaviour instanceof ConnectorError) throw behaviour;
      return behaviour;
    },
    listBranches: async () => options.branches ?? [branch('main', 'a'.repeat(40))],
  };
}

function processorFor(store: MemoryStore, connector: GitRepositoryConnector) {
  return new IntegrationSyncProcessor({
    store,
    createConnector: async () => connector,
    logger,
  });
}

const job = (attemptsMade = 0, maxAttempts = 3, data: unknown = payload) => ({
  id: payload.syncRunId,
  data,
  attemptsMade,
  maxAttempts,
});

const selectedPair: SelectedRepository[] = [
  { id: 'repo-1', externalId: '101', fullName: 'eah-sandbox/api' },
  { id: 'repo-2', externalId: '102', fullName: 'eah-sandbox/web' },
];

describe('IntegrationSyncProcessor', () => {
  it('rejects payloads that are not a sync job', async () => {
    const store = new MemoryStore();
    await expect(
      processorFor(store, fakeConnector()).process(job(0, 3, { syncRunId: 'x' })),
    ).rejects.toBeInstanceOf(InvalidSyncPayloadError);
  });

  it('skips runs that are no longer pending (idempotent redelivery)', async () => {
    const store = new MemoryStore();
    store.claimResult = { kind: 'skip' };
    expect(await processorFor(store, fakeConnector()).process(job())).toEqual({
      outcome: 'skipped',
    });
    expect(store.finished).toEqual([]);
  });

  it('cancels the run without calling the provider when the connection became unusable', async () => {
    const store = new MemoryStore();
    store.claimResult = {
      kind: 'unusable',
      runId: payload.syncRunId,
      reason: 'connection_unavailable',
    };
    let created = false;
    const processor = new IntegrationSyncProcessor({
      store,
      createConnector: async () => {
        created = true;
        return fakeConnector();
      },
      logger,
    });
    expect(await processor.process(job())).toEqual({
      outcome: 'cancelled',
      reason: 'connection_unavailable',
    });
    expect(store.cancelled).toEqual(['connection_unavailable']);
    expect(created).toBe(false);
  });

  it('stores discovered repositories and marks the connection healthy', async () => {
    const store = new MemoryStore({ syncType: 'DISCOVERY' });
    const repositories = [
      repository('101', 'eah-sandbox/api'),
      repository('102', 'eah-sandbox/web'),
    ];
    const result = await processorFor(store, fakeConnector({ repositories })).process(job());

    expect(result).toEqual({
      outcome: 'finished',
      status: 'COMPLETED',
      processedItems: 2,
      failedItems: 0,
    });
    expect(store.discovered).toEqual([{ repositories, complete: true }]);
    expect(store.outcomes).toEqual([{ ok: true }]);
  });

  it('mirrors branches of each selected repository and checkpoints after each one', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    const byName = {
      'eah-sandbox/api': repository('101', 'eah-sandbox/api'),
      'eah-sandbox/web': repository('102', 'eah-sandbox/web'),
    };
    const result = await processorFor(store, fakeConnector({ byName })).process(job());

    expect(result).toMatchObject({ status: 'COMPLETED', processedItems: 2, failedItems: 0 });
    expect(store.snapshots.map((snapshot) => snapshot.repositoryId)).toEqual(['repo-1', 'repo-2']);
    expect(store.progress.map((progress) => progress.checkpoint.completedRepositoryIds)).toEqual([
      ['repo-1'],
      ['repo-1', 'repo-2'],
    ]);
    expect(store.finished[0]?.progress.checkpoint.changedBranches).toBe(2);
  });

  it('reports PARTIAL when one repository is gone, without flagging the connection', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    const byName = { 'eah-sandbox/api': repository('101', 'eah-sandbox/api') };
    const result = await processorFor(store, fakeConnector({ byName })).process(job());

    expect(result).toMatchObject({ status: 'PARTIAL', processedItems: 1, failedItems: 1 });
    expect(store.finished[0]?.errorCode).toBe('not_found');
    expect(store.outcomes).toEqual([{ ok: true }]);
  });

  it('treats a repository whose name now points elsewhere as not found', async () => {
    const store = new MemoryStore();
    store.selected = [selectedPair[0] as SelectedRepository];
    const byName = { 'eah-sandbox/api': repository('999', 'eah-sandbox/api') };
    const result = await processorFor(store, fakeConnector({ byName })).process(job());

    expect(result).toMatchObject({ status: 'FAILED', processedItems: 0, failedItems: 1 });
    expect(store.snapshots).toEqual([]);
    expect(store.outcomes).toEqual([]);
  });

  it('resumes after the repositories completed by an earlier attempt', async () => {
    const store = new MemoryStore({
      processedItems: 1,
      checkpoint: { ...EMPTY_CHECKPOINT, completedRepositoryIds: ['repo-1'], changedBranches: 1 },
    });
    store.selected = selectedPair;
    const byName = { 'eah-sandbox/web': repository('102', 'eah-sandbox/web') };
    const result = await processorFor(store, fakeConnector({ byName })).process(job(1));

    expect(result).toMatchObject({ status: 'COMPLETED', processedItems: 2 });
    expect(store.snapshots.map((snapshot) => snapshot.repositoryId)).toEqual(['repo-2']);
  });

  it('rethrows retryable failures while attempts remain, keeping completed work', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    const byName = {
      'eah-sandbox/api': repository('101', 'eah-sandbox/api'),
      'eah-sandbox/web': new ConnectorError('rate_limited', 'Rate limited.'),
    };
    await expect(
      processorFor(store, fakeConnector({ byName })).process(job(0)),
    ).rejects.toMatchObject({ kind: 'rate_limited' });
    expect(store.finished).toEqual([]);
    expect(store.progress.at(-1)?.checkpoint.completedRepositoryIds).toEqual(['repo-1']);
  });

  it('records a retryable failure as an item failure on the last attempt', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    const byName = {
      'eah-sandbox/api': repository('101', 'eah-sandbox/api'),
      'eah-sandbox/web': new ConnectorError('unavailable', 'Unavailable.'),
    };
    const result = await processorFor(store, fakeConnector({ byName })).process(job(2));
    expect(result).toMatchObject({ status: 'PARTIAL', processedItems: 1, failedItems: 1 });
    expect(store.finished[0]?.errorCode).toBe('unavailable');
  });

  it('fails the whole run on authentication errors and flags the connection', async () => {
    const store = new MemoryStore({ syncType: 'DISCOVERY' });
    const repositories = new ConnectorError('authentication', 'Bad credentials.');
    const result = await processorFor(store, fakeConnector({ repositories })).process(job());

    expect(result).toMatchObject({ outcome: 'finished', status: 'FAILED' });
    expect(store.finished).toEqual([
      expect.objectContaining({ status: 'FAILED', errorCode: 'authentication' }),
    ]);
    expect(store.outcomes).toEqual([{ ok: false, errorCode: 'authentication' }]);
  });

  it('fails with a configuration code when the credential reference cannot be resolved', async () => {
    const store = new MemoryStore();
    const processor = new IntegrationSyncProcessor({
      store,
      createConnector: async () => {
        throw new ConnectorError('configuration', 'Secret not set.');
      },
      logger,
    });
    expect(await processor.process(job())).toMatchObject({ status: 'FAILED' });
    expect(store.finished[0]?.errorCode).toBe('configuration');
  });

  it('retries an attempt that exceeded its deadline and fails it only on the last attempt', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    // The provider honours the abort signal, as HttpClient does.
    const slow: GitRepositoryConnector = {
      ...fakeConnector(),
      getRepository: (_ref, options) =>
        new Promise((_resolve, reject) => {
          options?.signal?.addEventListener('abort', () =>
            reject(new ConnectorError('cancelled', 'Request cancelled.')),
          );
        }),
    };
    const processor = new IntegrationSyncProcessor({
      store,
      createConnector: async () => slow,
      logger,
      attemptTimeoutMs: 20,
    });

    await expect(processor.process(job(0))).rejects.toMatchObject({ kind: 'cancelled' });
    expect(store.finished).toEqual([]);
    expect(store.progress).toEqual([]);

    expect(await processor.process(job(2))).toMatchObject({ status: 'FAILED', failedItems: 0 });
    expect(store.finished[0]?.errorCode).toBe('attempt_timeout');
    expect(store.outcomes).toEqual([]);
  });

  it('stops quietly when the run was closed elsewhere', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    store.runOpen = false;
    const byName = { 'eah-sandbox/api': repository('101', 'eah-sandbox/api') };
    expect(await processorFor(store, fakeConnector({ byName })).process(job())).toEqual({
      outcome: 'cancelled',
      reason: 'run_closed',
    });
    expect(store.finished).toEqual([]);
  });

  it('stores unexpected errors as `internal` on the last attempt and retries before', async () => {
    const store = new MemoryStore();
    store.selected = selectedPair;
    store.listSelected = async () => {
      throw new Error('database unavailable');
    };
    const processor = processorFor(store, fakeConnector());
    await expect(processor.process(job(0))).rejects.toThrow('database unavailable');
    expect(await processor.process(job(2))).toMatchObject({ status: 'FAILED' });
    expect(store.finished[0]?.errorCode).toBe('internal');
    expect(store.outcomes).toEqual([]);
  });
});

describe('createSyncJobHandler', () => {
  const handlerFor = (store: MemoryStore) =>
    createSyncJobHandler(processorFor(store, fakeConnector()), logger);

  const bullJob = (name: string, data: unknown) =>
    ({ id: '1', name, data, attemptsMade: 0, opts: { attempts: 3 } }) as unknown as Job;

  it('fails unknown job names and invalid payloads without retries', async () => {
    const handler = handlerFor(new MemoryStore());
    await expect(handler(bullJob('other', payload))).rejects.toBeInstanceOf(UnrecoverableError);
    await expect(handler(bullJob('integration.sync', {}))).rejects.toBeInstanceOf(
      UnrecoverableError,
    );
  });

  it('processes integration.sync jobs', async () => {
    const store = new MemoryStore({ syncType: 'DISCOVERY' });
    await expect(handlerFor(store)(bullJob('integration.sync', payload))).resolves.toMatchObject({
      outcome: 'finished',
    });
  });
});
