import { JOB_NAMES } from '@eah/contracts';
import { type Job, UnrecoverableError } from 'bullmq';
import type { JobHandler } from '../jobs/job-handler.js';
import type { Logger } from '../logger.js';
import { type IntegrationSyncProcessor, InvalidSyncPayloadError } from './sync-processor.js';

/**
 * Handler of the `integration-sync` queue. Invalid payloads and unknown job names fail
 * with `UnrecoverableError`; provider failures are retried by BullMQ only while the
 * processor rethrows them (retryable errors with attempts left).
 */
export function createSyncJobHandler(
  processor: IntegrationSyncProcessor,
  logger: Logger,
): JobHandler {
  return async (job: Job): Promise<unknown> => {
    if (job.name !== JOB_NAMES.integrationSync) {
      throw new UnrecoverableError(`Unknown job name: ${job.name}`);
    }
    try {
      return await processor.process({
        id: job.id,
        data: job.data,
        attemptsMade: job.attemptsMade,
        maxAttempts: job.opts.attempts ?? 1,
      });
    } catch (error) {
      if (error instanceof InvalidSyncPayloadError) {
        logger.warn({ jobId: job.id }, 'Job rejected: invalid payload');
        throw new UnrecoverableError(error.message);
      }
      throw error;
    }
  };
}
