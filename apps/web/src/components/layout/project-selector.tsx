'use client';

import { ChevronDown, Code2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useActiveProject, useProjects } from '@/hooks/use-api';
import { useWorkspaceStore } from '@/stores/workspace-store';

export function ProjectSelector() {
  const projects = useProjects();
  const { project } = useActiveProject();
  const selectProject = useWorkspaceStore((state) => state.selectProject);

  if (projects.isLoading) {
    return <Skeleton className="h-14 w-72" />;
  }
  const items = projects.data?.items ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={items.length === 0}
        className="flex h-14 w-full min-w-64 items-center gap-3 rounded-card border border-border bg-surface px-4 text-left hover:border-border-strong disabled:opacity-60 sm:w-72"
        aria-label="Selecionar projeto"
      >
        <Code2 aria-hidden="true" className="size-5 text-[#c4b5fd]" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted-foreground">Projeto</span>
          <span className="block truncate text-sm font-semibold">
            {project?.name ?? 'Nenhum projeto disponível'}
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Projetos com acesso</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={project?.id ?? ''} onValueChange={selectProject}>
          {items.map((item) => (
            <DropdownMenuRadioItem key={item.id} value={item.id}>
              {item.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
