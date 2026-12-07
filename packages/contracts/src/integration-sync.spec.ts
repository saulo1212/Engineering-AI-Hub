import { describe, expect, it } from 'vitest';
import {
  gitRepositoryResourceMetadataSchema,
  MAX_SELECTED_REPOSITORIES,
  selectRepositoriesRequestSchema,
  startSyncRequestSchema,
} from './integration-sync.js';
import { integrationSyncJobPayloadSchema } from './jobs.js';

describe('integration sync contracts', () => {
  it('accepts only discovery and incremental runs from the API', () => {
    expect(startSyncRequestSchema.safeParse({ type: 'DISCOVERY' }).success).toBe(true);
    expect(startSyncRequestSchema.safeParse({ type: 'INCREMENTAL' }).success).toBe(true);
    expect(startSyncRequestSchema.safeParse({ type: 'FULL' }).success).toBe(false);
  });

  it('rejects repeated or too many repositories in a selection', () => {
    expect(selectRepositoriesRequestSchema.safeParse({ externalIds: ['1', '2'] }).success).toBe(
      true,
    );
    expect(selectRepositoriesRequestSchema.safeParse({ externalIds: ['1', '1'] }).success).toBe(
      false,
    );
    const tooMany = Array.from({ length: MAX_SELECTED_REPOSITORIES + 1 }, (_, i) => String(i));
    expect(selectRepositoriesRequestSchema.safeParse({ externalIds: tooMany }).success).toBe(false);
  });

  it('validates stored repository metadata', () => {
    const metadata = {
      owner: 'eah-sandbox',
      name: 'api',
      fullName: 'eah-sandbox/api',
      description: null,
      defaultBranch: 'main',
      visibility: 'PRIVATE',
      primaryLanguage: null,
      archived: false,
    };
    expect(gitRepositoryResourceMetadataSchema.safeParse(metadata).success).toBe(true);
    expect(
      gitRepositoryResourceMetadataSchema.safeParse({ ...metadata, visibility: 'SECRET' }).success,
    ).toBe(false);
  });

  it('sync job payloads carry identifiers only', () => {
    const payload = {
      syncRunId: '0190b000-0000-7000-8000-000000000001',
      organizationId: '0190b000-0000-7000-8000-000000000002',
      projectId: '0190b000-0000-7000-8000-000000000003',
      integrationId: '0190b000-0000-7000-8000-000000000004',
      requestedByUserId: '0190b000-0000-7000-8000-000000000005',
      correlationId: 'corr-0001',
    };
    const parsed = integrationSyncJobPayloadSchema.parse({ ...payload, token: 'ignored' });
    expect(parsed).toEqual(payload);
    expect(integrationSyncJobPayloadSchema.safeParse({ ...payload, syncRunId: 'x' }).success).toBe(
      false,
    );
  });
});
