import { z } from 'zod';
import { isoDateTimeSchema, uuidSchema } from './common.js';

/**
 * Discovery, repository selection and synchronization status (Phase 02, ADR-0027).
 * Discovery lists what the credential can see; nothing is used by the project until
 * it is selected. Synchronization runs in the worker and is tracked as sync runs.
 */

/** `DISCOVERY` lists repositories; `INCREMENTAL` refreshes branches of selected ones. */
export const SYNC_TYPES = ['DISCOVERY', 'INCREMENTAL'] as const;
export const syncTypeSchema = z.enum(SYNC_TYPES);
export type SyncType = z.infer<typeof syncTypeSchema>;

export const syncRunStatusSchema = z.enum([
  'PENDING',
  'RUNNING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
  'PARTIAL',
]);
export type SyncRunStatus = z.infer<typeof syncRunStatusSchema>;

export const startSyncRequestSchema = z.object({ type: syncTypeSchema });
export type StartSyncRequest = z.infer<typeof startSyncRequestSchema>;

export const integrationSyncRunSchema = z.object({
  id: uuidSchema,
  connectionId: uuidSchema,
  type: z.enum(['FULL', 'INCREMENTAL', 'PERMISSIONS', 'DISCOVERY']),
  status: syncRunStatusSchema,
  processedItems: z.number().int().nonnegative(),
  failedItems: z.number().int().nonnegative(),
  /** Connector error kind (e.g. `authentication`) or a sync code; never provider text. */
  errorCode: z.string().nullable(),
  startedAt: isoDateTimeSchema.nullable(),
  completedAt: isoDateTimeSchema.nullable(),
  createdAt: isoDateTimeSchema,
});
export type IntegrationSyncRun = z.infer<typeof integrationSyncRunSchema>;

export const syncRunListResponseSchema = z.object({ items: z.array(integrationSyncRunSchema) });
export type SyncRunListResponse = z.infer<typeof syncRunListResponseSchema>;

export const repositoryVisibilitySchema = z.enum(['PUBLIC', 'INTERNAL', 'PRIVATE']);

/** A repository the credential can see, as found by the last discovery. */
export const discoveredRepositorySchema = z.object({
  externalId: z.string(),
  fullName: z.string(),
  description: z.string().nullable(),
  url: z.string(),
  defaultBranch: z.string().nullable(),
  visibility: repositoryVisibilitySchema,
  primaryLanguage: z.string().nullable(),
  archived: z.boolean(),
  lastDiscoveredAt: isoDateTimeSchema.nullable(),
  /** Id of the project repository when selected, otherwise null. */
  repositoryId: uuidSchema.nullable(),
});
export type DiscoveredRepository = z.infer<typeof discoveredRepositorySchema>;

export const discoveredRepositoryListResponseSchema = z.object({
  items: z.array(discoveredRepositorySchema),
});
export type DiscoveredRepositoryListResponse = z.infer<
  typeof discoveredRepositoryListResponseSchema
>;

/** Upper bound of repositories one connection may contribute to a project. */
export const MAX_SELECTED_REPOSITORIES = 100;

/** Replaces the selection: listed repositories are kept or added, the others removed. */
export const selectRepositoriesRequestSchema = z.object({
  externalIds: z
    .array(z.string().trim().min(1).max(255))
    .max(MAX_SELECTED_REPOSITORIES)
    .refine((ids) => new Set(ids).size === ids.length, 'Repositórios repetidos na seleção.'),
});
export type SelectRepositoriesRequest = z.infer<typeof selectRepositoriesRequestSchema>;

export const repositoryBranchSchema = z.object({
  name: z.string(),
  headCommitSha: z.string().nullable(),
  isDefault: z.boolean(),
  updatedAt: isoDateTimeSchema,
});

export const projectRepositorySchema = z.object({
  id: uuidSchema,
  connectionId: uuidSchema,
  externalId: z.string(),
  fullName: z.string(),
  description: z.string().nullable(),
  url: z.string(),
  defaultBranch: z.string().nullable(),
  visibility: repositoryVisibilitySchema,
  primaryLanguage: z.string().nullable(),
  /** Known branches; empty until the first incremental synchronization. */
  branches: z.array(repositoryBranchSchema),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type ProjectRepository = z.infer<typeof projectRepositorySchema>;

export const projectRepositoryListResponseSchema = z.object({
  items: z.array(projectRepositorySchema),
});
export type ProjectRepositoryListResponse = z.infer<typeof projectRepositoryListResponseSchema>;

/** `IntegrationResource.resourceType` of discovered Git repositories. */
export const GIT_REPOSITORY_RESOURCE_TYPE = 'git_repository';

/**
 * Shape of `IntegrationResource.metadata` for Git repositories, written by the worker
 * and read by the API. Stored JSON is re-validated on read.
 */
export const gitRepositoryResourceMetadataSchema = z.object({
  owner: z.string().min(1).max(255),
  name: z.string().min(1).max(255),
  fullName: z.string().min(1).max(512),
  description: z.string().max(2000).nullable(),
  defaultBranch: z.string().min(1).max(255).nullable(),
  visibility: repositoryVisibilitySchema,
  primaryLanguage: z.string().max(64).nullable(),
  archived: z.boolean(),
});
export type GitRepositoryResourceMetadata = z.infer<typeof gitRepositoryResourceMetadataSchema>;
