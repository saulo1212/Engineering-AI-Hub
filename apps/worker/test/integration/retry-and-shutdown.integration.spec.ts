import { randomUUID } from 'node:crypto';
import { DEFAULT_JOB_OPTIONS, JOB_NAMES } from '@eah/contracts';
import { type Job, Queue, QueueEvents, Worker } from 'bullmq';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createJobHandler } from '../../src/jobs/job-handler.js';
import { createLogger } from '../../src/logger.js';
import { createGracefulShutdown } from '../../src/shutdown.js';
import { TestConnections } from './support/test-redis.js';

const logger = createLogger({ LOG_LEVEL: 'silent', NODE_ENV: 'test' });
const JOB_TIMEOUT_MS = 15_000;
/** Timer granularity tolerance when comparing backoff delays. */
const CLOCK_TOLERANCE_MS = 25;

function demoPayload(message: string) {
  return { correlationId: randomUUID(), requestedByUserId: randomUUID(), message };
}

/** A queue unique to each test: the real `system` queue is never touched. */
function createTestQueue(connections: TestConnections) {
  const name = `it-system-${randomUUID()}`;
  const queue = new Queue(name, {
    connection: connections.create(),
    defaultJobOptions: DEFAULT_JOB_OPTIONS,
  });
  const events = new QueueEvents(name, { connection: connections.create() });
  return { name, queue, events };
}

describe('worker resilience (integration)', () => {
  let connections: TestConnections;
  let queue: Queue;
  let events: QueueEvents;
  let queueName: string;
  const workers: Worker[] = [];

  beforeEach(async () => {
    connections = new TestConnections();
    ({ name: queueName, queue, events } = createTestQueue(connections));
    await events.waitUntilReady();
  });

  afterEach(async () => {
    await Promise.all(workers.splice(0).map((worker) => worker.close()));
    await events.close();
    await queue.obliterate({ force: true });
    await queue.close();
    await connections.closeAll();
  });

  describe('retry with DEFAULT_JOB_OPTIONS (P01-111)', () => {
    // Simulates a transient failure (e.g. a dependency timeout) in front of the real handler.
    const attemptTimes = new Map<string, number[]>();

    beforeEach(() => {
      attemptTimes.clear();
      const handler = createJobHandler(logger);
      const processor = async (job: Job) => {
        const id = job.id ?? '';
        attemptTimes.set(id, [...(attemptTimes.get(id) ?? []), Date.now()]);
        if (id.startsWith('broken-') || (id.startsWith('flaky-') && job.attemptsMade === 0)) {
          throw new Error('transient failure');
        }
        return handler(job);
      };
      workers.push(new Worker(queueName, processor, { connection: connections.create() }));
    });

    it('retries a transient failure after the configured backoff and then succeeds', async () => {
      const job = await queue.add(JOB_NAMES.demoEcho, demoPayload('retry me'), {
        jobId: `flaky-${randomUUID()}`,
      });

      const result = await job.waitUntilFinished(events, JOB_TIMEOUT_MS);
      expect(result).toMatchObject({ echoed: 'retry me' });

      const times = attemptTimes.get(job.id ?? '') ?? [];
      expect(times).toHaveLength(2);
      const [first = 0, second = 0] = times;
      expect(second - first).toBeGreaterThanOrEqual(
        DEFAULT_JOB_OPTIONS.backoff.delay - CLOCK_TOLERANCE_MS,
      );
    });

    it('gives up after the configured attempts with exponential backoff', async () => {
      const job = await queue.add(JOB_NAMES.demoEcho, demoPayload('always fails'), {
        jobId: `broken-${randomUUID()}`,
      });

      await expect(job.waitUntilFinished(events, JOB_TIMEOUT_MS)).rejects.toThrow(
        'transient failure',
      );
      expect(await (await queue.getJob(job.id ?? ''))?.getState()).toBe('failed');

      const times = attemptTimes.get(job.id ?? '') ?? [];
      expect(times).toHaveLength(DEFAULT_JOB_OPTIONS.attempts);
      const delay = DEFAULT_JOB_OPTIONS.backoff.delay;
      const [first = 0, second = 0, third = 0] = times;
      expect(second - first).toBeGreaterThanOrEqual(delay - CLOCK_TOLERANCE_MS);
      expect(third - second).toBeGreaterThanOrEqual(2 * delay - CLOCK_TOLERANCE_MS);
    });
  });

  describe('graceful shutdown (P01-112)', () => {
    it('waits for the active job, stops fetching new ones and exits 0', async () => {
      let jobStarted: () => void = () => {};
      const started = new Promise<void>((resolve) => {
        jobStarted = resolve;
      });
      let releaseJob: () => void = () => {};
      const released = new Promise<void>((resolve) => {
        releaseJob = resolve;
      });

      const handler = createJobHandler(logger);
      const workerConnection = connections.create();
      const worker = new Worker(
        queueName,
        async (job: Job) => {
          jobStarted();
          await released; // A long-running job still in progress when the signal arrives.
          return handler(job);
        },
        { connection: workerConnection },
      );
      workers.push(worker);

      const exit = vi.fn();
      const shutdown = createGracefulShutdown({
        worker,
        connection: workerConnection,
        logger,
        timeoutMs: JOB_TIMEOUT_MS,
        exit,
      });

      const active = await queue.add(JOB_NAMES.demoEcho, demoPayload('in flight'));
      await started;

      const shuttingDown = shutdown('SIGTERM');
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(exit).not.toHaveBeenCalled(); // Still draining the active job.
      expect(await active.getState()).toBe('active');

      releaseJob();
      await shuttingDown;

      expect(exit).toHaveBeenCalledExactlyOnceWith(0);
      expect(await (await queue.getJob(active.id ?? ''))?.getState()).toBe('completed');

      // After shutdown the worker no longer consumes the queue.
      const late = await queue.add(JOB_NAMES.demoEcho, demoPayload('after shutdown'));
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(await late.getState()).toBe('waiting');
    });
  });
});
