import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-client';
import { EmptyState } from './empty-state';

interface ErrorStateProps {
  readonly error: unknown;
  readonly onRetry?: () => void;
  readonly title?: string;
}

/** Shows a safe message and the correlation ID (for support) — never stack traces. */
export function ErrorState({
  error,
  onRetry,
  title = 'Não foi possível carregar os dados',
}: ErrorStateProps) {
  const message = error instanceof ApiError ? error.message : 'Ocorreu um erro inesperado.';
  const correlationId = error instanceof ApiError ? error.correlationId : null;
  return (
    <EmptyState
      icon={AlertTriangle}
      title={title}
      description={
        <>
          <span>{message}</span>
          {correlationId ? (
            <span className="mt-1 block font-mono text-xs text-subtle-foreground">
              ID: {correlationId}
            </span>
          ) : null}
        </>
      }
      action={
        onRetry ? (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RotateCw aria-hidden="true" /> Tentar novamente
          </Button>
        ) : undefined
      }
    />
  );
}
