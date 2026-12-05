/**
 * Connector contracts (docs/ROADMAP.md Phase 02, Epic 01). Connectors are read-only:
 * no method changes state at the provider. Every call accepts an AbortSignal so
 * callers (API requests, worker jobs) can cancel; failures are `ConnectorError`s.
 */

export type IntegrationProviderId = 'GITHUB';

export interface ConnectorCallOptions {
  readonly signal?: AbortSignal;
}

/** Identity behind the credential, as reported by the provider (never the secret). */
export interface ConnectionInfo {
  readonly accountLogin: string;
  readonly accountType: string;
}

export interface HealthStatus {
  readonly healthy: boolean;
  readonly checkedAt: string;
  /** Present when unhealthy: the ConnectorError kind, never provider text. */
  readonly reason?: string;
}

export type RepositoryVisibility = 'PUBLIC' | 'INTERNAL' | 'PRIVATE';

export interface RepositorySummary {
  readonly externalId: string;
  readonly owner: string;
  readonly name: string;
  readonly fullName: string;
  readonly description: string | null;
  readonly url: string;
  readonly defaultBranch: string;
  readonly visibility: RepositoryVisibility;
  readonly primaryLanguage: string | null;
  readonly archived: boolean;
}

export interface RepositoryRef {
  readonly owner: string;
  readonly name: string;
}

export interface BranchSummary {
  readonly name: string;
  readonly headCommitSha: string;
  readonly protected: boolean;
}

export interface CommitSummary {
  readonly sha: string;
  readonly message: string;
  readonly authorName: string | null;
  readonly authoredAt: string | null;
  readonly url: string;
}

export interface TreeEntry {
  readonly path: string;
  readonly sha: string;
  readonly sizeBytes: number | null;
}

export interface RepositoryTree {
  readonly ref: string;
  /** Files allowed by the content policy (see path-policy.ts). */
  readonly entries: readonly TreeEntry[];
  /** Files skipped by the content policy. */
  readonly excludedCount: number;
  /** The provider truncated the listing: entries are incomplete. */
  readonly truncated: boolean;
}

export interface FileContent {
  readonly path: string;
  readonly ref: string;
  readonly sha: string;
  readonly sizeBytes: number;
  readonly content: string;
  readonly url: string | null;
}

export interface ListOptions extends ConnectorCallOptions {
  /** Upper bound on returned items, across pages. */
  readonly maxItems?: number;
}

export interface CommitListOptions extends ListOptions {
  readonly ref?: string;
  readonly path?: string;
  readonly since?: string;
}

/** Operations every connector supports. */
export interface IntegrationConnector {
  readonly provider: IntegrationProviderId;
  /** Verifies that the credential works; returns the identity behind it. */
  validateConnection(options?: ConnectorCallOptions): Promise<ConnectionInfo>;
  /** Never throws: failures are reported as an unhealthy status. */
  healthCheck(options?: ConnectorCallOptions): Promise<HealthStatus>;
}

/** Read-only access to Git repositories. */
export interface GitRepositoryConnector extends IntegrationConnector {
  listRepositories(options?: ListOptions): Promise<readonly RepositorySummary[]>;
  getRepository(
    repository: RepositoryRef,
    options?: ConnectorCallOptions,
  ): Promise<RepositorySummary>;
  listBranches(repository: RepositoryRef, options?: ListOptions): Promise<readonly BranchSummary[]>;
  listCommits(
    repository: RepositoryRef,
    options?: CommitListOptions,
  ): Promise<readonly CommitSummary[]>;
  listTree(
    repository: RepositoryRef,
    ref: string,
    options?: ConnectorCallOptions,
  ): Promise<RepositoryTree>;
  /** Markdown documentation files in the repository (first documentation source, 2026-12-05). */
  listDocuments(
    repository: RepositoryRef,
    ref: string,
    options?: ConnectorCallOptions,
  ): Promise<RepositoryTree>;
  readFile(
    repository: RepositoryRef,
    path: string,
    ref: string,
    options?: ConnectorCallOptions,
  ): Promise<FileContent>;
}
