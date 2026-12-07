import {
  ConnectorError,
  type ConnectorTarget,
  type GitRepositoryConnector,
  isConnectorError,
  type RepositoryRef,
} from '@eah/connectors';
import { integrationSyncJobPayloadSchema } from '@eah/contracts';
import type { Logger } from '../logger.js';
import type {
  ClaimedRun,
  FinalRunStatus,
  RunProgress,
  SelectedRepository,
  SyncStore,
} from './sync-store.js';

/** Hard limit of one job attempt, all provider calls included. */
export const SYNC_ATTEMPT_TIMEOUT_MS = 10 * 60 * 1000;
/** Upper bound of repositories one discovery stores. */
export const MAX_DISCOVERED_REPOSITORIES = 1000;
/** Upper bound of branches mirrored per repository. */
export const MAX_BRANCHES_PER_REPOSITORY = 100;
/** Error code of failures that are not connector errors (details stay in the logs). */
export const INTERNAL_ERROR_CODE = 'internal';
/** Error code of a run whose last attempt exceeded `attemptTimeoutMs`. */
export const ATTEMPT_TIMEOUT_CODE = 'attempt_timeout';

/** Errors that stop the whole run: retrying other repositories cannot help. */
const RUN_FATAL_KINDS: ReadonlySet<string> = new Set([
  'authentication',
  'authorization',
  'configuration',
]);

export class InvalidSyncPayloadError extends Error {
  constructor() {
    super('Invalid payload for job integration.sync');
    this.name = 'InvalidSyncPayloadError';
  }
}

export interface SyncJob {
  readonly id?: string | undefined;
  readonly data: unknown;
  /** Attempts already made before this one (BullMQ `attemptsMade`). */
  readonly attemptsMade: number;
  /** Total attempts configured for the job. */
  readonly maxAttempts: number;
}

export type SyncJobResult =
  | { readonly outcome: 'skipped' }
  | { readonly outcome: 'cancelled'; readonly reason: string }
  | {
      readonly outcome: 'finished';
      readonly status: FinalRunStatus;
      readonly processedItems: number;
      readonly failedItems: number;
    };

export interface SyncProcessorOptions {
  readonly store: SyncStore;
  readonly createConnector: (target: ConnectorTarget) => Promise<GitRepositoryConnector>;
  readonly logger: Logger;
  readonly attemptTimeoutMs?: number;
}

/** A retryable failure with attempts left: BullMQ retries the job, the run stays RUNNING. */
class RetryLater extends Error {
  constructor(readonly original: unknown) {
    super('Retrying synchronization later');
  }
}

/**
 * Processes `integration.sync` jobs (ADR-0027). The job only names a persisted run;
 * the connection is revalidated before any provider call, credentials are resolved
 * from their reference, and the outcome is stored on the run. Connectors are
 * read-only, so retries are safe; progress is checkpointed per repository.
 */
export class IntegrationSyncProcessor {
  private readonly attemptTimeoutMs: number;

  constructor(private readonly options: SyncProcessorOptions) {
    this.attemptTimeoutMs = options.attemptTimeoutMs ?? SYNC_ATTEMPT_TIMEOUT_MS;
  }

  async process(job: SyncJob): Promise<SyncJobResult> {
    const parsed = integrationSyncJobPayloadSchema.safeParse(job.data);
    if (!parsed.success) {
      throw new InvalidSyncPayloadError();
    }
    const payload = parsed.data;
    const { store } = this.options;
    const logger = this.options.logger.child({
      syncRunId: payload.syncRunId,
      correlationId: payload.correlationId,
    });

    const claim = await store.claim(payload);
    if (claim.kind === 'skip') {
      logger.info('Sync run not pending; skipping');
      return { outcome: 'skipped' };
    }
    if (claim.kind === 'unusable') {
      logger.warn({ reason: claim.reason }, 'Sync run cancelled: connection unusable');
      await store.cancel(claim.runId, claim.reason);
      return { outcome: 'cancelled', reason: claim.reason };
    }

    const run = claim.run;
    const lastAttempt = job.attemptsMade + 1 >= job.maxAttempts;
    // Latest saved progress, so a failed run still reports what it completed.
    const state: { progress: RunProgress } = { progress: initialProgress(run) };
    const signal = AbortSignal.timeout(this.attemptTimeoutMs);
    try {
      const connector = await this.options.createConnector(run.target);
      const progress =
        run.syncType === 'DISCOVERY'
          ? await this.discover(run, connector, signal)
          : await this.synchronize(run, connector, signal, lastAttempt, state, logger);
      if (!progress) {
        return { outcome: 'cancelled', reason: 'run_closed' };
      }
      const status = finalStatus(progress);
      await store.finish(run.runId, status, progress, progress.checkpoint.firstErrorCode);
      // Repository-level failures (e.g. one repository removed) say nothing about the
      // connection; any completed provider call proves the credential works.
      if (status !== 'FAILED' || progress.processedItems > 0) {
        await store.recordConnectionOutcome(run, { ok: true });
      }
      logger.info({ status, ...countsOf(progress) }, 'Sync run finished');
      return { outcome: 'finished', status, ...countsOf(progress) };
    } catch (error) {
      const cause = error instanceof RetryLater ? error.original : error;
      // Our own deadline, not the provider: the next attempt resumes from the checkpoint.
      const timedOut = signal.aborted;
      const errorCode = timedOut
        ? ATTEMPT_TIMEOUT_CODE
        : isConnectorError(cause)
          ? cause.kind
          : INTERNAL_ERROR_CODE;
      const retryable = timedOut || (isConnectorError(cause) ? cause.retryable : true);
      if (retryable && !lastAttempt) {
        logger.warn({ errorCode, attempt: job.attemptsMade + 1 }, 'Sync attempt failed; retrying');
        throw cause;
      }
      if (!timedOut && !isConnectorError(cause)) {
        logger.error({ err: cause }, 'Sync run failed unexpectedly');
      }
      const progress = state.progress;
      await store.finish(run.runId, 'FAILED', progress, errorCode);
      if (!timedOut && isConnectorError(cause)) {
        await this.recordFailure(run, errorCode);
      }
      logger.warn({ errorCode }, 'Sync run failed');
      return { outcome: 'finished', status: 'FAILED', ...countsOf(progress) };
    }
  }

  private async discover(
    run: ClaimedRun,
    connector: GitRepositoryConnector,
    signal: AbortSignal,
  ): Promise<RunProgress> {
    const repositories = await connector.listRepositories({
      signal,
      maxItems: MAX_DISCOVERED_REPOSITORIES,
    });
    const complete = repositories.length < MAX_DISCOVERED_REPOSITORIES;
    await this.options.store.saveDiscovered(run, repositories, complete);
    return {
      processedItems: repositories.length,
      failedItems: 0,
      checkpoint: run.checkpoint,
    };
  }

  /**
   * Incremental synchronization of the selected repositories: refreshes metadata and
   * mirrors branch heads, recording only what changed. Repositories finished by an
   * earlier attempt are skipped (checkpoint). Returns null when the run was closed.
   */
  private async synchronize(
    run: ClaimedRun,
    connector: GitRepositoryConnector,
    signal: AbortSignal,
    lastAttempt: boolean,
    state: { progress: RunProgress },
    logger: Logger,
  ): Promise<RunProgress | null> {
    const { store } = this.options;
    const selected = await store.listSelected(run);
    const done = new Set(run.checkpoint.completedRepositoryIds);

    for (const repository of selected) {
      if (done.has(repository.id)) continue;
      let failedCode: string | null = null;
      let changed = 0;
      try {
        changed = await this.synchronizeRepository(run, connector, repository, signal);
      } catch (error) {
        // The attempt deadline passed: stop here instead of failing every remaining item.
        if (signal.aborted || !isConnectorError(error)) throw error;
        if (RUN_FATAL_KINDS.has(error.kind)) throw error;
        if (error.retryable && !lastAttempt) throw new RetryLater(error);
        // not_found, too_large, invalid_response… affect this repository only.
        failedCode = error.kind;
        logger.warn(
          { repositoryId: repository.id, errorCode: error.kind },
          'Repository synchronization failed',
        );
      }
      const previous = state.progress;
      const progress: RunProgress = {
        processedItems: previous.processedItems + (failedCode ? 0 : 1),
        failedItems: previous.failedItems + (failedCode ? 1 : 0),
        checkpoint: {
          completedRepositoryIds: [...previous.checkpoint.completedRepositoryIds, repository.id],
          changedBranches: previous.checkpoint.changedBranches + changed,
          firstErrorCode: previous.checkpoint.firstErrorCode ?? failedCode,
        },
      };
      if (!(await store.saveProgress(run.runId, progress))) {
        return null;
      }
      state.progress = progress;
    }
    return state.progress;
  }

  private async synchronizeRepository(
    run: ClaimedRun,
    connector: GitRepositoryConnector,
    repository: SelectedRepository,
    signal: AbortSignal,
  ): Promise<number> {
    const ref = toRepositoryRef(repository.fullName);
    const summary = await connector.getRepository(ref, { signal });
    if (summary.externalId !== repository.externalId) {
      // The name now points to a different repository (renamed or recreated).
      throw new ConnectorError('not_found', 'Repository identity changed.');
    }
    const branches = await connector.listBranches(ref, {
      signal,
      maxItems: MAX_BRANCHES_PER_REPOSITORY,
    });
    const changes = await this.options.store.applySnapshot(
      run,
      repository.id,
      summary,
      branches,
      branches.length < MAX_BRANCHES_PER_REPOSITORY,
    );
    return changes.added + changes.updated + changes.removed;
  }

  private async recordFailure(run: ClaimedRun, errorCode: string): Promise<void> {
    // Only provider-side failures say something about the connection itself.
    if (errorCode !== 'cancelled') {
      await this.options.store.recordConnectionOutcome(run, { ok: false, errorCode });
    }
  }
}

function toRepositoryRef(fullName: string): RepositoryRef {
  const separator = fullName.indexOf('/');
  return { owner: fullName.slice(0, separator), name: fullName.slice(separator + 1) };
}

function finalStatus(progress: RunProgress): FinalRunStatus {
  if (progress.failedItems === 0) return 'COMPLETED';
  return progress.processedItems === 0 ? 'FAILED' : 'PARTIAL';
}

function initialProgress(run: ClaimedRun): RunProgress {
  return {
    processedItems: run.processedItems,
    failedItems: run.failedItems,
    checkpoint: run.checkpoint,
  };
}

function countsOf(progress: RunProgress) {
  return { processedItems: progress.processedItems, failedItems: progress.failedItems };
}
