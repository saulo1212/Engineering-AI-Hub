import { beforeEach, describe, expect, it } from 'vitest';
import { useNotificationStore } from './notification-store';

beforeEach(() => {
  useNotificationStore.setState({ notifications: [] });
});

describe('notification store', () => {
  it('keeps only the most recent notifications', () => {
    const { notify } = useNotificationStore.getState();
    for (const title of ['a', 'b', 'c', 'd']) notify({ tone: 'neutral', title });
    expect(useNotificationStore.getState().notifications.map((n) => n.title)).toEqual([
      'b',
      'c',
      'd',
    ]);
  });

  it('dismisses a notification by id', () => {
    useNotificationStore.getState().notify({ tone: 'success', title: 'ok' });
    const [first] = useNotificationStore.getState().notifications;
    if (!first) throw new Error('expected a notification');
    useNotificationStore.getState().dismiss(first.id);
    expect(useNotificationStore.getState().notifications).toEqual([]);
  });
});
