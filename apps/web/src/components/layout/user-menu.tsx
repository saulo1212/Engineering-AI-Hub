'use client';

import { ChevronsUpDown, LogOut, Settings } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/hooks/use-api';
import { apiPost } from '@/lib/api-client';
import { initialsOf } from '@/lib/format';

export function UserMenu() {
  const user = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);

  if (user.isLoading || !user.data) {
    return <Skeleton className="h-12 w-full" />;
  }
  const { name, email, organizations } = user.data;
  const organizationName = organizations[0]?.name ?? 'Sem organização';

  const logout = async () => {
    setSigningOut(true);
    try {
      await apiPost('/auth/logout', {});
    } finally {
      window.location.assign('/login');
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex w-full items-center gap-3 rounded-control p-2 text-left hover:bg-surface-elevated"
        aria-label={`Menu do usuário ${name}`}
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/25 text-sm font-semibold text-[#ddd6fe]"
        >
          {initialsOf(name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{organizationName}</span>
        </span>
        <ChevronsUpDown aria-hidden="true" className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-60">
        <DropdownMenuLabel>{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings aria-hidden="true" /> Configurações
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void logout()} disabled={signingOut}>
          <LogOut aria-hidden="true" /> {signingOut ? 'Saindo…' : 'Sair'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
