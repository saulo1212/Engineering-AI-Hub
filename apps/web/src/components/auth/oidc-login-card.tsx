'use client';

import { OIDC_LOGIN_ERRORS, type OidcLoginError, safeRedirectPath } from '@eah/contracts';
import { KeyRound, LogIn } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const ERROR_MESSAGES: Record<OidcLoginError, string> = {
  oidc_failed: 'Não foi possível concluir o login no provedor de identidade. Tente novamente.',
  oidc_expired: 'A tentativa de login expirou ou já foi utilizada. Inicie o login novamente.',
  oidc_not_linked:
    'Sua conta corporativa ainda não está vinculada a um usuário da plataforma. Solicite acesso a um administrador.',
};

function loginErrorOf(value: string | null): OidcLoginError | null {
  return OIDC_LOGIN_ERRORS.find((code) => code === value) ?? null;
}

/**
 * Corporate sign-in (AUTH_MODE=oidc). A plain link, not fetch: the browser must navigate
 * to the API, which redirects to the identity provider (Authorization Code + PKCE).
 */
export function OidcLoginCard() {
  const searchParams = useSearchParams();
  const error = loginErrorOf(searchParams.get('error'));
  const returnTo = safeRedirectPath(searchParams.get('next'));
  const loginHref = `/api/v1/auth/oidc/login?${new URLSearchParams({ returnTo })}`;

  return (
    <Card>
      <CardContent className="space-y-5 pt-5">
        <p className="flex gap-2 text-sm text-muted-foreground">
          <KeyRound aria-hidden="true" className="size-4 shrink-0" />
          Entre com a sua conta corporativa pelo provedor de identidade da organização.
        </p>
        {error ? (
          <p role="alert" className="text-sm text-danger">
            {ERROR_MESSAGES[error]}
          </p>
        ) : null}
        <Button asChild className="w-full">
          <a href={loginHref}>
            <LogIn aria-hidden="true" /> Entrar com SSO corporativo
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}
