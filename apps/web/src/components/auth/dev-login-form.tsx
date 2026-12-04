'use client';

import { devLoginRequestSchema, devUserListResponseSchema, safeRedirectPath } from '@eah/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { LogIn, TriangleAlert } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { OidcLoginCard } from '@/components/auth/oidc-login-card';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSystemInfo } from '@/hooks/use-api';
import { ApiError, apiGet, apiPost } from '@/lib/api-client';

type LoginValues = z.infer<typeof devLoginRequestSchema>;

export function DevLoginForm() {
  const searchParams = useSearchParams();
  const system = useSystemInfo();
  const isDevAuth = system.data?.authMode === 'dev';
  const users = useQuery({
    queryKey: ['auth', 'dev-users'],
    queryFn: ({ signal }) => apiGet('/auth/dev/users', devUserListResponseSchema, signal),
    enabled: isDevAuth,
  });
  const form = useForm<LoginValues>({ resolver: zodResolver(devLoginRequestSchema) });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await apiPost('/auth/dev/login', values);
      window.location.assign(safeRedirectPath(searchParams.get('next')));
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : 'Falha ao entrar.');
    }
  });

  if (system.isLoading) return <Skeleton className="h-64" />;
  if (system.isError)
    return (
      <ErrorState error={system.error} onRetry={() => system.refetch()} title="API indisponível" />
    );
  if (!isDevAuth) {
    return <OidcLoginCard />;
  }

  return (
    <Card>
      <CardContent className="space-y-5 pt-5">
        <p
          role="note"
          className="flex gap-2 rounded-control bg-warning/10 p-3 text-xs text-warning ring-1 ring-warning/25"
        >
          <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
          Autenticação de desenvolvimento: selecione um usuário sintético. Disponível apenas em
          ambientes locais e de teste.
        </p>
        {users.isLoading ? (
          <Skeleton className="h-32" />
        ) : users.isError ? (
          <ErrorState error={users.error} onRetry={() => users.refetch()} />
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium">Usuário</legend>
              {(users.data?.items ?? []).map((user) => (
                <label
                  key={user.id}
                  className="flex cursor-pointer items-center gap-3 rounded-control border border-border p-3 hover:border-border-strong has-[:checked]:border-primary has-[:checked]:bg-primary/10"
                >
                  <input
                    type="radio"
                    value={user.email}
                    className="accent-[#8b5cf6]"
                    {...form.register('email')}
                  />
                  <span className="text-sm">
                    <span className="block font-medium">{user.name}</span>
                    <span className="block text-xs text-muted-foreground">{user.email}</span>
                  </span>
                </label>
              ))}
              {form.formState.errors.email ? (
                <p role="alert" className="text-xs text-danger">
                  Selecione um usuário.
                </p>
              ) : null}
            </fieldset>
            {submitError ? (
              <p role="alert" className="text-sm text-danger">
                {submitError}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              <LogIn aria-hidden="true" /> {form.formState.isSubmitting ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
