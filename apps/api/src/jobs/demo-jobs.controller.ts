import { randomUUID } from 'node:crypto';
import {
  createDemoJobRequestSchema,
  type DemoEchoJobPayload,
  type DemoJobStatusResponse,
  demoEchoJobResultSchema,
  demoJobStatusResponseSchema,
  JOB_NAMES,
  jobStateSchema,
} from '@eah/contracts';
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Req } from '@nestjs/common';
import { ApiAcceptedResponse, ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { z } from 'zod';
import { CurrentPrincipal } from '../auth/current-principal.decorator.js';
import { AppError } from '../common/errors/app-error.js';
import {
  type AppRequest,
  getCorrelationId,
  type Principal,
} from '../common/http/request-context.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe.js';
import { AppConfig } from '../config/app-config.js';
import { SystemQueue } from '../infrastructure/queue/system-queue.js';

const JOB_RATE_LIMIT = { default: { limit: 10, ttl: 60_000 } };

/** Enqueues a demonstration job to validate the API → Redis → Worker pipeline. */
@ApiTags('jobs')
@Controller('jobs/demo')
export class DemoJobsController {
  constructor(
    private readonly config: AppConfig,
    private readonly systemQueue: SystemQueue,
  ) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle(JOB_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(createDemoJobRequestSchema) })
  @ApiAcceptedResponse({ description: 'Job enfileirado' })
  async create(
    @Body(new ZodValidationPipe(createDemoJobRequestSchema)) body: z.output<
      typeof createDemoJobRequestSchema
    >,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<{ jobId: string }> {
    this.assertDemoMode();
    const jobId = randomUUID();
    const payload: DemoEchoJobPayload = {
      correlationId: getCorrelationId(request),
      requestedByUserId: principal.userId,
      message: body.message,
    };
    await this.systemQueue.queue.add(JOB_NAMES.demoEcho, payload, { jobId });
    return { jobId };
  }

  @Get(':jobId')
  @ApiOkResponse({ schema: toOpenApiSchema(demoJobStatusResponseSchema) })
  async status(
    @Param('jobId') jobId: string,
    @CurrentPrincipal() principal: Principal,
  ): Promise<DemoJobStatusResponse> {
    this.assertDemoMode();
    const job = await this.systemQueue.queue.getJob(jobId);
    // Ownership check: other users' jobs are indistinguishable from missing jobs.
    if (
      !job ||
      job.name !== JOB_NAMES.demoEcho ||
      job.data?.requestedByUserId !== principal.userId
    ) {
      throw AppError.notFound('Job');
    }
    const state = jobStateSchema.safeParse(await job.getState());
    const result = demoEchoJobResultSchema.safeParse(job.returnvalue);
    return {
      jobId,
      state: state.success ? state.data : 'unknown',
      attemptsMade: job.attemptsMade,
      result: result.success ? result.data : null,
      failedReason: job.failedReason ? 'Falha no processamento do job.' : null,
    };
  }

  private assertDemoMode(): void {
    if (!this.config.env.DEMO_MODE) {
      throw AppError.featureUnavailable('Modo demonstração desabilitado.');
    }
  }
}
