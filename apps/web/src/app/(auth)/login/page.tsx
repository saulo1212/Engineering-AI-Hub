import { Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { DevLoginForm } from '@/components/auth/dev-login-form';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = { title: 'Entrar' };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-full bg-primary/20 ring-1 ring-primary/40"
          >
            <Sparkles className="size-6 text-[#c4b5fd]" />
          </span>
          <h1 className="text-2xl font-semibold tracking-tight">Engineering AI Hub</h1>
          <p className="text-sm text-muted-foreground">
            Acesse a plataforma de IA aplicada à engenharia de software
          </p>
        </div>
        <Suspense fallback={<Skeleton className="h-64" />}>
          <DevLoginForm />
        </Suspense>
      </div>
    </main>
  );
}
