'use client';

import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspaceStore } from '@/stores/workspace-store';

export function MobileMenuButton() {
  const setOpen = useWorkspaceStore((state) => state.setMobileSidebarOpen);
  return (
    <Button
      variant="ghost"
      size="icon"
      className="lg:hidden"
      onClick={() => setOpen(true)}
      aria-label="Abrir menu"
    >
      <Menu aria-hidden="true" />
    </Button>
  );
}
