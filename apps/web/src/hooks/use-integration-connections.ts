'use client';

import {
  type CreateConnectionRequest,
  type CredentialReferenceInput,
  connectionTestResponseSchema,
  discoveredRepositoryListResponseSchema,
  type IntegrationSyncRun,
  integrationConnectionListResponseSchema,
  integrationConnectionSchema,
  integrationSyncRunSchema,
  projectRepositoryListResponseSchema,
  type SyncType,
  syncRunListResponseSchema,
} from '@eah/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiSend } from '@/lib/api-client';
import { queryKeys } from './use-api';

/** While a run is pending or running, its status is polled at this interval. */
export const SYNC_POLL_INTERVAL_MS = 3000;

const ACTIVE_RUN_STATUSES: ReadonlySet<IntegrationSyncRun['status']> = new Set([
  'PENDING',
  'RUNNING',
]);

export function isRunActive(run: IntegrationSyncRun): boolean {
  return ACTIVE_RUN_STATUSES.has(run.status);
}

export const connectionKeys = {
  all: (projectId: string) => ['projects', projectId, 'integrations', 'connections'] as const,
  detail: (projectId: string, connectionId: string) =>
    [...connectionKeys.all(projectId), connectionId] as const,
  syncRuns: (projectId: string, connectionId: string) =>
    [...connectionKeys.detail(projectId, connectionId), 'sync-runs'] as const,
  discovered: (projectId: string, connectionId: string) =>
    [...connectionKeys.detail(projectId, connectionId), 'discovered-repositories'] as const,
  repositories: (projectId: string, connectionId: string) =>
    [...connectionKeys.detail(projectId, connectionId), 'repositories'] as const,
};

function connectionsPath(projectId: string): string {
  return `/projects/${encodeURIComponent(projectId)}/integrations/connections`;
}

function connectionPath(projectId: string, connectionId: string): string {
  return `${connectionsPath(projectId)}/${encodeURIComponent(connectionId)}`;
}

export function useConnections(projectId: string | undefined) {
  return useQuery({
    queryKey: connectionKeys.all(projectId ?? 'none'),
    queryFn: ({ signal }) =>
      apiGet(connectionsPath(projectId ?? ''), integrationConnectionListResponseSchema, signal),
    enabled: Boolean(projectId),
  });
}

export function useConnection(projectId: string | undefined, connectionId: string) {
  return useQuery({
    queryKey: connectionKeys.detail(projectId ?? 'none', connectionId),
    queryFn: ({ signal }) =>
      apiGet(connectionPath(projectId ?? '', connectionId), integrationConnectionSchema, signal),
    enabled: Boolean(projectId),
  });
}

/** Sync runs, most recent first; polled while any run is still pending or running. */
export function useSyncRuns(projectId: string | undefined, connectionId: string) {
  return useQuery({
    queryKey: connectionKeys.syncRuns(projectId ?? 'none', connectionId),
    queryFn: ({ signal }) =>
      apiGet(
        `${connectionPath(projectId ?? '', connectionId)}/sync-runs`,
        syncRunListResponseSchema,
        signal,
      ),
    enabled: Boolean(projectId),
    refetchInterval: (query) =>
      query.state.data?.items.some(isRunActive) ? SYNC_POLL_INTERVAL_MS : false,
  });
}

export function useDiscoveredRepositories(projectId: string | undefined, connectionId: string) {
  return useQuery({
    queryKey: connectionKeys.discovered(projectId ?? 'none', connectionId),
    queryFn: ({ signal }) =>
      apiGet(
        `${connectionPath(projectId ?? '', connectionId)}/discovered-repositories`,
        discoveredRepositoryListResponseSchema,
        signal,
      ),
    enabled: Boolean(projectId),
  });
}

export function useProjectRepositories(projectId: string | undefined, connectionId: string) {
  return useQuery({
    queryKey: connectionKeys.repositories(projectId ?? 'none', connectionId),
    queryFn: ({ signal }) =>
      apiGet(
        `${connectionPath(projectId ?? '', connectionId)}/repositories`,
        projectRepositoryListResponseSchema,
        signal,
      ),
    enabled: Boolean(projectId),
  });
}

/** Refreshes everything derived from connections, including the catalog status. */
function useInvalidateConnections(projectId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: connectionKeys.all(projectId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.integrations(projectId) }),
    ]);
}

export function useCreateConnection(projectId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: (request: CreateConnectionRequest) =>
      apiSend('POST', connectionsPath(projectId), integrationConnectionSchema, request),
    onSuccess: invalidate,
  });
}

export function useTestConnection(projectId: string, connectionId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: () =>
      apiSend(
        'POST',
        `${connectionPath(projectId, connectionId)}/test`,
        connectionTestResponseSchema,
      ),
    onSuccess: invalidate,
  });
}

export function useSetConnectionEnabled(projectId: string, connectionId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: (enabled: boolean) =>
      apiSend(
        'POST',
        `${connectionPath(projectId, connectionId)}/${enabled ? 'enable' : 'disable'}`,
        integrationConnectionSchema,
      ),
    onSuccess: invalidate,
  });
}

export function useRotateCredential(projectId: string, connectionId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: (credential: CredentialReferenceInput) =>
      apiSend(
        'PUT',
        `${connectionPath(projectId, connectionId)}/credential`,
        integrationConnectionSchema,
        { credential },
      ),
    onSuccess: invalidate,
  });
}

export function useRevokeCredential(projectId: string, connectionId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: () =>
      apiSend(
        'DELETE',
        `${connectionPath(projectId, connectionId)}/credential`,
        integrationConnectionSchema,
      ),
    onSuccess: invalidate,
  });
}

export function useStartSync(projectId: string, connectionId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: (type: SyncType) =>
      apiSend('POST', `${connectionPath(projectId, connectionId)}/sync`, integrationSyncRunSchema, {
        type,
      }),
    onSuccess: invalidate,
  });
}

export function useSelectRepositories(projectId: string, connectionId: string) {
  const invalidate = useInvalidateConnections(projectId);
  return useMutation({
    mutationFn: (externalIds: readonly string[]) =>
      apiSend(
        'PUT',
        `${connectionPath(projectId, connectionId)}/repositories`,
        projectRepositoryListResponseSchema,
        { externalIds },
      ),
    onSuccess: invalidate,
  });
}
