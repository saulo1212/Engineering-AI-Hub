'use client';

import { FolderKanban } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useProjects } from '@/hooks/use-api';

const STATUS_LABELS = { ACTIVE: 'Ativo', INACTIVE: 'Inativo', ARCHIVED: 'Arquivado' } as const;

export function ProjectList() {
  const projects = useProjects();
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Projetos</h1>
        <p className="text-muted-foreground">Projetos aos quais você possui acesso.</p>
      </header>
      {projects.isLoading ? (
        <Skeleton className="h-48" />
      ) : projects.isError ? (
        <ErrorState error={projects.error} onRetry={() => projects.refetch()} />
      ) : (projects.data?.items.length ?? 0) === 0 ? (
        <Card>
          <EmptyState
            icon={FolderKanban}
            title="Nenhum projeto disponível"
            description="Solicite acesso a um administrador do projeto."
          />
        </Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.data?.items.map((project) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.id}`}
                className="block h-full rounded-card border border-border bg-surface p-5 hover:border-border-strong"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{project.name}</span>
                  <Badge tone={project.status === 'ACTIVE' ? 'success' : 'neutral'}>
                    {STATUS_LABELS[project.status]}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {project.description ?? 'Sem descrição.'}
                </p>
                <p className="mt-3 font-mono text-xs text-subtle-foreground">{project.slug}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
