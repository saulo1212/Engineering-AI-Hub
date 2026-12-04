import { JOB_NAMES } from '@eah/contracts';
import { type Job, UnrecoverableError } from 'bullmq';
import type { Logger } from '../logger.js';
import { correlationIdOf, InvalidJobPayloadError, processDemoEcho } from './demo-echo.processor.js';

export type JobHandler = (job: Job) => Promise<unknown>;

/**
 * Routes jobs of the `system` queue to their processors. Invalid payloads and unknown
 * job names fail with `UnrecoverableError`, because retrying cannot fix them.
 */
export function createJobHandler(logger: Logger): JobHandler {
  return async (job: Job): Promise<unknown> => {
    const jobLogger = logger.child({
      jobId: job.id,
      jobName: job.name,
      attempt: job.attemptsMade + 1,
      correlationId: correlationIdOf(job.data),
    });
    jobLogger.info('Job started');
    try {
      switch (job.name) {
        case JOB_NAMES.demoEcho: {
          const result = processDemoEcho(job.data);
          jobLogger.info('Job completed');
          return result;
        }
        default:
          throw new UnrecoverableError(`Unknown job name: ${job.name}`);
      }
    } catch (error) {
      if (error instanceof InvalidJobPayloadError) {
        jobLogger.warn('Job rejected: invalid payload');
        throw new UnrecoverableError(error.message);
      }
      throw error;
    }
  };
}
