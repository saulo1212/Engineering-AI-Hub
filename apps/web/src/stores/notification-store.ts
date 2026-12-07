'use client';

import { create } from 'zustand';

export type NotificationTone = 'success' | 'danger' | 'neutral';

export interface Notification {
  readonly id: number;
  readonly tone: NotificationTone;
  readonly title: string;
  readonly description?: string;
}

/** Oldest notifications are dropped beyond this many, so the stack never grows unbounded. */
const MAX_VISIBLE_NOTIFICATIONS = 3;

interface NotificationState {
  readonly notifications: readonly Notification[];
  notify(notification: Omit<Notification, 'id'>): void;
  dismiss(id: number): void;
}

let nextId = 1;

/** Transient UI feedback (toasts). Never put secrets or provider responses in a notification. */
export const useNotificationStore = create<NotificationState>()((set) => ({
  notifications: [],
  notify: (notification) =>
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id: nextId++ }].slice(
        -MAX_VISIBLE_NOTIFICATIONS,
      ),
    })),
  dismiss: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((notification) => notification.id !== id),
    })),
}));

export function useNotify() {
  return useNotificationStore((state) => state.notify);
}
