'use client';

import { ErrorState } from '@/components/shared/error-state';

export default function PlatformError({
  error,
  reset,
}: {
  readonly error: Error & { digest?: string };
  readonly reset: () => void;
}) {
  return <ErrorState error={error} onRetry={reset} title="Não foi possível exibir esta página" />;
}
