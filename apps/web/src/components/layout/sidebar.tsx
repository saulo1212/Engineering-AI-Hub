'use client';

import { Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useWorkspaceStore } from '@/stores/workspace-store';
import { isActivePath, NAVIGATION } from './navigation';
import { UserMenu } from './user-menu';

function SidebarContent({ onNavigate }: { readonly onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <Link href="/dashboard" className="flex items-center gap-3 px-5 py-6" onClick={onNavigate}>
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full bg-primary/20 ring-1 ring-primary/40"
        >
          <Sparkles className="size-5 text-[#c4b5fd]" />
        </span>
        <span className="text-lg font-semibold tracking-tight">Engineering AI Hub</span>
      </Link>
      <nav aria-label="Navegação principal" className="flex-1 space-y-1 px-3">
        {NAVIGATION.map((item) => {
          const active = isActivePath(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-control px-3 py-2.5 text-sm transition-colors',
                active
                  ? 'bg-primary/20 font-medium text-foreground ring-1 ring-primary/25'
                  : 'text-muted-foreground hover:bg-surface-elevated hover:text-foreground',
              )}
            >
              <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3">
        <UserMenu />
      </div>
    </div>
  );
}

export function Sidebar() {
  const open = useWorkspaceStore((state) => state.mobileSidebarOpen);
  const setOpen = useWorkspaceStore((state) => state.setMobileSidebarOpen);
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: close the drawer whenever the route changes
  useEffect(() => setOpen(false), [pathname, setOpen]);

  return (
    <>
      <aside className="hidden w-68 shrink-0 border-r border-border bg-sidebar lg:block">
        <div className="sticky top-0 h-dvh">
          <SidebarContent />
        </div>
      </aside>
      {open ? (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <aside className="relative h-full w-72 border-r border-border bg-sidebar">
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute right-3 top-6"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
            >
              <X aria-hidden="true" />
            </Button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
