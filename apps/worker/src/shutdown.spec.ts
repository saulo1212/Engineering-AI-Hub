import { describe, expect, it, vi } from 'vitest';
import { createLogger } from './logger.js';
import { createGracefulShutdown } from './shutdown.js';

const logger = createLogger({ LOG_LEVEL: 'silent', NODE_ENV: 'test' });

function setup(overrides: { close?: () => Promise<void>; quit?: () => Promise<unknown> } = {}) {
  const calls: string[] = [];
  const exit = vi.fn((code: number) => {
    calls.push(`exit:${code}`);
  });
  const shutdown = createGracefulShutdown({
    worker: {
      close:
        overrides.close ??
        (async () => {
          calls.push('worker.close');
        }),
    },
    connection: {
      quit:
        overrides.quit ??
        (async () => {
          calls.push('connection.quit');
        }),
    },
    logger,
    timeoutMs: 50,
    exit,
  });
  return { shutdown, exit, calls };
}

describe('createGracefulShutdown', () => {
  it('drains the worker, then closes Redis, then exits 0', async () => {
    const { shutdown, calls } = setup();
    await shutdown('SIGTERM');
    expect(calls).toEqual(['worker.close', 'connection.quit', 'exit:0']);
  });

  it('ignores repeated signals while shutting down', async () => {
    const { shutdown, exit } = setup();
    await Promise.all([shutdown('SIGTERM'), shutdown('SIGINT')]);
    await shutdown('SIGTERM');
    expect(exit).toHaveBeenCalledTimes(1);
  });

  it('exits 1 when closing fails', async () => {
    const { shutdown, exit } = setup({
      close: async () => {
        throw new Error('close failed');
      },
    });
    await shutdown('SIGTERM');
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('exits 1 when draining exceeds the timeout', async () => {
    const { shutdown, exit } = setup({ close: () => new Promise<void>(() => {}) });
    void shutdown('SIGTERM');
    await vi.waitFor(() => expect(exit).toHaveBeenCalledExactlyOnceWith(1), { timeout: 1_000 });
  });
});
