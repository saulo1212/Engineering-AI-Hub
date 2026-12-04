'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { IntegrationsPanel } from '@/components/integrations/integrations-panel';
import { KnowledgeSummaryPanel } from '@/components/knowledge/knowledge-summary-panel';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useProject } from '@/hooks/use-api';

export function ProjectDetail({ projectId }: { readonly projectId: string }) {
  const project = useProject(projectId);
  if (project.isLoading) return <Skeleton className="h-96" />;
  if (project.isError || !project.data) {
    return <ErrorState error={project.error} title="Projeto não encontrado ou sem acesso" />;
  }
  const data = project.data;
  return (
    <div className="space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Projetos
      </Link>
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
        <p className="text-muted-foreground">{data.description ?? 'Sem descrição.'}</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Detalhes</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Identificador</dt>
                <dd className="font-mono">{data.slug}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Branch padrão</dt>
                <dd className="font-mono">{data.defaultBranch ?? '—'}</dd>
              </div>
              <div>
                <dt className="mb-1 text-muted-foreground">Suas permissões</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {data.permissions.map((permission) => (
                    <Badge key={permission}>{permission}</Badge>
                  ))}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
        <IntegrationsPanel projectId={data.id} />
        <KnowledgeSummaryPanel projectId={data.id} />
      </div>
    </div>
  );
}
