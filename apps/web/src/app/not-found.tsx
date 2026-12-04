import { SearchX } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <EmptyState
        icon={SearchX}
        title="Página não encontrada"
        description="O endereço acessado não existe ou você não possui acesso."
        action={
          <Button asChild variant="secondary">
            <Link href="/dashboard">Voltar ao início</Link>
          </Button>
        }
      />
    </main>
  );
}
