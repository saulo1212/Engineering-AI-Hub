import type { Logger } from './logger.js';

export interface GracefulShutdownOptions {
  /** BullMQ worker: `close()` stops fetching new jobs and waits for active ones. */
  readonly worker: { close(): Promise<void> };
  readonly connection: { quit(): Promise<unknown> };
  readonly logger: Logger;
  /** Hard limit: a job that never finishes must not block the process forever. */
  readonly timeoutMs: number;
  readonly exit: (code: number) => void;
}

/**
 * Builds the shutdown routine for SIGTERM/SIGINT: drain active jobs, close Redis and
 * exit 0; exit 1 on error or when draining exceeds `timeoutMs`. Repeated signals are ignored.
 */
export function createGracefulShutdown(
  options: GracefulShutdownOptions,
): (signal: string) => Promise<void> {
  const { worker, connection, logger, timeoutMs, exit } = options;
  let shuttingDown = false;

  return async (signal: string): Promise<void> => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    logger.info({ signal }, 'Graceful shutdown started');
    const forceExit = setTimeout(() => {
      logger.error({ timeoutMs }, 'Graceful shutdown timed out; exiting');
      exit(1);
    }, timeoutMs);
    forceExit.unref();
    try {
      await worker.close();
      await connection.quit();
      clearTimeout(forceExit);
      logger.info('Graceful shutdown completed');
      exit(0);
    } catch (error) {
      clearTimeout(forceExit);
      logger.error({ err: error }, 'Error during shutdown');
      exit(1);
    }
  };
}
