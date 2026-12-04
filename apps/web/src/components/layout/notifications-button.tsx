'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

export function NotificationsButton() {
  return (
    <Tooltip content="Notificações serão disponibilizadas em fase futura">
      <Button
        variant="secondary"
        size="icon"
        className="size-14 rounded-card"
        aria-disabled="true"
        aria-label="Notificações (indisponível)"
      >
        <Bell aria-hidden="true" className="size-5!" />
      </Button>
    </Tooltip>
  );
}
