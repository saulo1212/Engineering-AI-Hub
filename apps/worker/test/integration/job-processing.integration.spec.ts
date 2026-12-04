import { randomUUID } from 'node:crypto';
import { DEFAULT_JOB_OPTIONS, JOB_NAMES } from '@eah/contracts';
import { Queue, QueueEvents, Worker } from 'bullmq';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createJobHandler } from '../../src/jobs/job-handler.js';
import { createLogger } from '../../src/logger.js';
import { TestConnections } from './support/test-redis.js';

const JOB_TIMEOUT_MS = 10_000;

describe('system queue processing (integration)', () => {
  // A queue unique to this run: the real `system` queue is never touched.
  const queueName = `it-system-${randomUUID()}`;
  let connections: TestConnections;
  let queue: Queue;
  let queueEvents: QueueEvents;
  let worker: Worker;

  beforeAll(async () => {
    connections = new TestConnections();
    queue = new Queue(queueName, {
      connection: connections.create(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    });
    queueEvents = new QueueEvents(queueName, { connection: connections.create() });
    const logger = createLogger({ LOG_LEVEL: 'silent', NODE_ENV: 'test' });
    worker = new Worker(queueName, createJobHandler(logger), { connection: connections.create() });
    await Promise.all([queueEvents.waitUntilReady(), worker.waitUntilReady()]);
  });

  afterAll(async () => {
    await worker?.close();
    await queueEvents?.close();
    await queue?.obliterate({ force: true });
    await queue?.close();
    await connections?.closeAll();
  });

  it('processes demo.echo end to end', async () => {
    const job = await queue.add(JOB_NAMES.demoEcho, {
      correlationId: randomUUID(),
      requestedByUserId: randomUUID(),
      message: 'hello from integration',
    });

    const result = await job.waitUntilFinished(queueEvents, JOB_TIMEOUT_MS);
    expect(result).toMatchObject({ echoed: 'hello from integration' });
    expect(await job.getState()).toBe('completed');
  });

  it('does not retry an invalid payload, even with retries configured', async () => {
    const job = await queue.add(JOB_NAMES.demoEcho, { message: 42 });

    await expect(job.waitUntilFinished(queueEvents, JOB_TIMEOUT_MS)).rejects.toThrow(
      /Invalid payload/,
    );
    const stored = await queue.getJob(job.id ?? '');
    expect(await stored?.getState()).toBe('failed');
    expect(stored?.attemptsMade).toBe(1);
    expect(DEFAULT_JOB_OPTIONS.attempts).toBeGreaterThan(1);
  });

  it('does not retry unknown job names', async () => {
    const job = await queue.add('unknown.job', {});

    await expect(job.waitUntilFinished(queueEvents, JOB_TIMEOUT_MS)).rejects.toThrow(
      /Unknown job name/,
    );
    const stored = await queue.getJob(job.id ?? '');
    expect(stored?.attemptsMade).toBe(1);
  });
});
