import type {
  BranchSummary,
  ConnectorTarget,
  IntegrationProviderId,
  RepositorySummary,
} from '@eah/connectors';
import type { IntegrationSyncJobPayload } from '@eah/contracts';
import { z } from 'zod';

export type SyncRunType = 'FULL' | 'INCREMENTAL' | 'PERMISSIONS' | 'DISCOVERY';
export type FinalRunStatus = 'COMPLETED' | 'PARTIAL' | 'FAILED';

/** Progress kept on the run, so a retried job resumes instead of starting over. */
export const syncCheckpointSchema = z.object({
  completedRepositoryIds: z.array(z.string()).default([]),
  changedBranches: z.number().int().nonnegative().default(0),
  firstErrorCode: z.string().nullable().default(null),
});
export type SyncCheckpoint = z.infer<typeof syncCheckpointSchema>;

export const EMPTY_CHECKPOINT: SyncCheckpoint = {
  completedRepositoryIds: [],
  changedBranches: 0,
  firstErrorCode: null,
};

export interface ClaimedRun {
  readonly runId: string;
  readonly organizationId: string;
  readonly projectId: string;
  readonly integrationId: string;
  readonly syncType: SyncRunType;
  readonly processedItems: number;
  readonly failedItems: number;
  readonly checkpoint: SyncCheckpoint;
  /** Id of the active credential the run uses; outcomes apply only while it stays active. */
  readonly credentialId: string;
  readonly target: ConnectorTarget & { readonly provider: IntegrationProviderId };
}

/** Why a run cannot proceed; stored as the run's error code. */
export type UnusableReason = 'connection_unavailable' | 'unsupported_provider';

export type ClaimResult =
  | { readonly kind: 'claimed'; readonly run: ClaimedRun }
  /** Unknown run, mismatching payload, or already finished: nothing to do. */
  | { readonly kind: 'skip' }
  | { readonly kind: 'unusable'; readonly runId: string; readonly reason: UnusableReason };

export interface RunProgress {
  readonly processedItems: number;
  readonly failedItems: number;
  readonly checkpoint: SyncCheckpoint;
}

export interface SelectedRepository {
  readonly id: string;
  readonly externalId: string;
  readonly fullName: string;
}

export interface BranchChanges {
  readonly added: number;
  readonly updated: number;
  readonly removed: number;
}

export type ConnectionOutcome =
  | { readonly ok: true }
  | { readonly ok: false; readonly errorCode: string };

/**
 * Persistence port of the synchronization worker. Every run update is conditional on
 * the run still being RUNNING, so a run closed elsewhere (stale cleanup) is never
 * overwritten: such calls return false.
 */
export interface SyncStore {
  /**
   * Revalidates the connection (enabled, linked to the project, active credential)
   * and moves the run to RUNNING. A retried job reclaims its RUNNING run.
   */
  claim(payload: IntegrationSyncJobPayload): Promise<ClaimResult>;
  cancel(runId: string, reason: UnusableReason): Promise<void>;
  saveProgress(runId: string, progress: RunProgress): Promise<boolean>;
  finish(
    runId: string,
    status: FinalRunStatus,
    progress: RunProgress,
    errorCode: string | null,
  ): Promise<boolean>;
  /**
   * Upserts discovered repositories. When `complete`, resources no longer visible to
   * the credential are removed (access revoked at the provider).
   */
  saveDiscovered(
    run: ClaimedRun,
    repositories: readonly RepositorySummary[],
    complete: boolean,
  ): Promise<void>;
  listSelected(run: ClaimedRun): Promise<SelectedRepository[]>;
  /**
   * Refreshes repository metadata and mirrors its branches (head SHAs). Branches
   * missing from the list are removed only when the list is `complete`.
   */
  applySnapshot(
    run: ClaimedRun,
    repositoryId: string,
    summary: RepositorySummary,
    branches: readonly BranchSummary[],
    complete: boolean,
  ): Promise<BranchChanges>;
  /** Updates the connection status, unless it was disabled or its credential changed. */
  recordConnectionOutcome(run: ClaimedRun, outcome: ConnectionOutcome): Promise<void>;
}
