'use client';

import {
  agentListResponseSchema,
  currentUserResponseSchema,
  integrationListResponseSchema,
  knowledgeSummaryResponseSchema,
  type Project,
  projectListResponseSchema,
  projectSchema,
  systemInfoResponseSchema,
} from '@eah/contracts';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { apiGet } from '@/lib/api-client';
import { useWorkspaceStore } from '@/stores/workspace-store';

export const queryKeys = {
  systemInfo: ['system', 'info'] as const,
  me: ['me'] as const,
  agents: ['agents'] as const,
  projects: ['projects'] as const,
  project: (projectId: string) => ['projects', projectId] as const,
  integrations: (projectId: string) => ['projects', projectId, 'integrations'] as const,
  knowledgeSummary: (projectId: string) => ['projects', projectId, 'knowledge', 'summary'] as const,
};

export function useSystemInfo() {
  return useQuery({
    queryKey: queryKeys.systemInfo,
    queryFn: ({ signal }) => apiGet('/system/info', systemInfoResponseSchema, signal),
    staleTime: Number.POSITIVE_INFINITY,
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: ({ signal }) => apiGet('/me', currentUserResponseSchema, signal),
  });
}

export function useAgents() {
  return useQuery({
    queryKey: queryKeys.agents,
    queryFn: ({ signal }) => apiGet('/agents', agentListResponseSchema, signal),
  });
}

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: ({ signal }) => apiGet('/projects', projectListResponseSchema, signal),
  });
}

export function useProject(projectId: string) {
  return useQuery({
    queryKey: queryKeys.project(projectId),
    queryFn: ({ signal }) =>
      apiGet(`/projects/${encodeURIComponent(projectId)}`, projectSchema, signal),
  });
}

export function useIntegrations(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.integrations(projectId ?? 'none'),
    queryFn: ({ signal }) =>
      apiGet(
        `/projects/${encodeURIComponent(projectId ?? '')}/integrations`,
        integrationListResponseSchema,
        signal,
      ),
    enabled: Boolean(projectId),
  });
}

export function useKnowledgeSummary(projectId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.knowledgeSummary(projectId ?? 'none'),
    queryFn: ({ signal }) =>
      apiGet(
        `/projects/${encodeURIComponent(projectId ?? '')}/knowledge/summary`,
        knowledgeSummaryResponseSchema,
        signal,
      ),
    enabled: Boolean(projectId),
  });
}

/**
 * Resolves the active project: the stored preference when it is still accessible,
 * otherwise the first accessible project (and the preference is updated).
 */
export function useActiveProject(): {
  project: Project | undefined;
  isLoading: boolean;
  isError: boolean;
} {
  const projects = useProjects();
  const selectedProjectId = useWorkspaceStore((state) => state.selectedProjectId);
  const selectProject = useWorkspaceStore((state) => state.selectProject);
  const items = projects.data?.items ?? [];
  const project = items.find((candidate) => candidate.id === selectedProjectId) ?? items[0];

  useEffect(() => {
    if (project && project.id !== selectedProjectId) {
      selectProject(project.id);
    }
  }, [project, selectedProjectId, selectProject]);

  return { project, isLoading: projects.isLoading, isError: projects.isError };
}
