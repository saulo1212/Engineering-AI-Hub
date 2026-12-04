'use client';

import type { AgentId } from '@eah/contracts';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface WorkspaceState {
  /** Preferred project. Only a UI preference: the API re-authorizes every request. */
  readonly selectedProjectId: string | null;
  readonly selectedAgentId: AgentId;
  readonly mobileSidebarOpen: boolean;
  selectProject(projectId: string): void;
  selectAgent(agentId: AgentId): void;
  setMobileSidebarOpen(open: boolean): void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      selectedProjectId: null,
      selectedAgentId: 'knowledge',
      mobileSidebarOpen: false,
      selectProject: (projectId) => set({ selectedProjectId: projectId }),
      selectAgent: (agentId) => set({ selectedAgentId: agentId }),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
    }),
    {
      name: 'eah-workspace',
      storage: createJSONStorage(() => localStorage),
      // Persist non-sensitive preferences only.
      partialize: (state) => ({
        selectedProjectId: state.selectedProjectId,
        selectedAgentId: state.selectedAgentId,
      }),
    },
  ),
);
