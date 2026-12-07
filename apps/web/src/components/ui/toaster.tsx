'use client';

import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { Toast as ToastPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { type NotificationTone, useNotificationStore } from '@/stores/notification-store';

const TOAST_DURATION_MS = 6000;

const TONES: Readonly<Record<NotificationTone, { icon: typeof Info; className: string }>> = {
  success: { icon: CircleCheck, className: 'text-success' },
  danger: { icon: CircleAlert, className: 'text-danger' },
  neutral: { icon: Info, className: 'text-muted-foreground' },
};

/** Renders the notification stack (Radix Toast: announced politely, swipe/Escape to dismiss). */
export function Toaster({ children }: { readonly children: ReactNode }) {
  const notifications = useNotificationStore((state) => state.notifications);
  const dismiss = useNotificationStore((state) => state.dismiss);
  return (
    <ToastPrimitive.Provider duration={TOAST_DURATION_MS} label="Notificação">
      {children}
      {notifications.map((notification) => {
        const tone = TONES[notification.tone];
        const Icon = tone.icon;
        return (
          <ToastPrimitive.Root
            key={notification.id}
            type={notification.tone === 'danger' ? 'foreground' : 'background'}
            onOpenChange={(open) => {
              if (!open) dismiss(notification.id);
            }}
            className="flex items-start gap-3 rounded-card border border-border bg-surface-elevated p-4 shadow-2xl"
          >
            <Icon aria-hidden="true" className={cn('mt-0.5 size-4 shrink-0', tone.className)} />
            <div className="flex-1 space-y-1">
              <ToastPrimitive.Title className="text-sm font-medium">
                {notification.title}
              </ToastPrimitive.Title>
              {notification.description ? (
                <ToastPrimitive.Description className="text-xs text-muted-foreground">
                  {notification.description}
                </ToastPrimitive.Description>
              ) : null}
            </div>
            <ToastPrimitive.Close
              aria-label="Fechar notificação"
              className="rounded-control p-1 text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden="true" className="size-3.5" />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        );
      })}
      <ToastPrimitive.Viewport className="fixed bottom-4 right-4 z-[60] flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2 outline-none" />
    </ToastPrimitive.Provider>
  );
}
