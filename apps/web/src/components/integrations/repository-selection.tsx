'use client';

import { type DiscoveredRepository, MAX_SELECTED_REPOSITORIES } from '@eah/contracts';
import { FolderGit2, Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useDiscoveredRepositories,
  useSelectRepositories,
} from '@/hooks/use-integration-connections';
import { ApiError } from '@/lib/api-client';
import { useNotify } from '@/stores/notification-store';
import { PermissionButton } from './permission-button';

const VISIBILITY_LABELS: Readonly<Record<DiscoveredRepository['visibility'], string>> = {
  PUBLIC: 'Público',
  INTERNAL: 'Interno',
  PRIVATE: 'Privado',
};

interface RepositorySelectionProps {
  readonly projectId: string;
  readonly connectionId: string;
  /** Null when the selection may be changed; otherwise the reason it cannot. */
  readonly unavailableReason: string | null;
}

function selectedIdsOf(items: readonly DiscoveredRepository[]): ReadonlySet<string> {
  return new Set(items.filter((item) => item.repositoryId).map((item) => item.externalId));
}

function sameSelection(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  return a.size === b.size && [...a].every((id) => b.has(id));
}

/** Chooses which discovered repositories the project uses. Nothing is synced until selected. */
export function RepositorySelection({
  projectId,
  connectionId,
  unavailableReason,
}: RepositorySelectionProps) {
  const discovered = useDiscoveredRepositories(projectId, connectionId);
  const select = useSelectRepositories(projectId, connectionId);
  const notify = useNotify();
  const items = discovered.data?.items ?? [];
  const persisted = useMemo(() => selectedIdsOf(items), [items]);
  /** Local edits; null means "follow what the API reports". */
  const [draft, setDraft] = useState<ReadonlySet<string> | null>(null);
  const [filter, setFilter] = useState('');
  const selection = draft ?? persisted;
  const dirty = !sameSelection(selection, persisted);
  const tooMany = selection.size > MAX_SELECTED_REPOSITORIES;
  const readOnly = unavailableReason !== null;

  const term = filter.trim().toLowerCase();
  const visible = term ? items.filter((item) => item.fullName.toLowerCase().includes(term)) : items;

  const toggle = (externalId: string) => {
    const next = new Set(selection);
    if (next.has(externalId)) next.delete(externalId);
    else next.add(externalId);
    setDraft(next);
  };

  const save = async () => {
    try {
      await select.mutateAsync([...selection]);
      setDraft(null);
      notify({ tone: 'success', title: 'Seleção de repositórios salva' });
    } catch (error) {
      notify({
        tone: 'danger',
        title: 'Não foi possível salvar a seleção',
        description: error instanceof ApiError ? error.message : undefined,
      });
    }
  };

  const saveReason =
    unavailableReason ??
    (tooMany
      ? `Selecione no máximo ${MAX_SELECTED_REPOSITORIES} repositórios.`
      : !dirty
        ? 'Nenhuma alteração para salvar.'
        : select.isPending
          ? 'Salvando…'
          : null);

  return (
    <Card aria-labelledby="repository-selection-title">
      <CardHeader className="flex-wrap">
        <CardTitle id="repository-selection-title">
          <FolderGit2 aria-hidden="true" className="size-5 text-primary" /> Repositórios
        </CardTitle>
        <div className="flex items-center gap-3">
          <span className="text-xs text-subtle-foreground" aria-live="polite">
            {selection.size} selecionado(s)
          </span>
          <PermissionButton size="sm" unavailableReason={saveReason} onClick={save}>
            <Save aria-hidden="true" /> Salvar seleção
          </PermissionButton>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {discovered.isLoading ? (
          <Skeleton className="h-32" />
        ) : discovered.isError ? (
          <ErrorState error={discovered.error} onRetry={() => discovered.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={FolderGit2}
            title="Nenhum repositório descoberto"
            description="Execute a descoberta de repositórios depois de testar a conexão."
            className="py-8"
          />
        ) : (
          <>
            <Input
              type="search"
              aria-label="Filtrar repositórios"
              placeholder="Filtrar por nome"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
            <fieldset disabled={readOnly}>
              <legend className="sr-only">Repositórios usados pelo projeto</legend>
              <ul className="max-h-96 divide-y divide-border/60 overflow-y-auto">
                {visible.map((repository) => (
                  <li key={repository.externalId}>
                    <label className="flex cursor-pointer items-start gap-3 py-2.5 has-[:disabled]:cursor-not-allowed">
                      <input
                        type="checkbox"
                        className="mt-1 accent-[#8b5cf6]"
                        checked={selection.has(repository.externalId)}
                        onChange={() => toggle(repository.externalId)}
                      />
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block truncate font-medium">{repository.fullName}</span>
                        {repository.description ? (
                          <span className="block truncate text-xs text-muted-foreground">
                            {repository.description}
                          </span>
                        ) : null}
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          <Badge>{VISIBILITY_LABELS[repository.visibility]}</Badge>
                          {repository.primaryLanguage ? (
                            <Badge>{repository.primaryLanguage}</Badge>
                          ) : null}
                          {repository.defaultBranch ? (
                            <Badge className="font-mono">{repository.defaultBranch}</Badge>
                          ) : null}
                          {repository.archived ? <Badge tone="warning">Arquivado</Badge> : null}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
            {visible.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum repositório corresponde ao filtro.
              </p>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
