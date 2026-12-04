import { type ReadinessResponse, readinessResponseSchema } from '@eah/contracts';
import { Controller, Get, HttpStatus, Res, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Public } from '../auth/public.decorator.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { PrismaService } from '../infrastructure/prisma/prisma.service.js';
import { RedisService } from '../infrastructure/redis/redis.service.js';

const READINESS_CHECK_TIMEOUT_MS = 2_000;

async function timed(check: () => Promise<void>): Promise<ReadinessResponse['checks'][string]> {
  const startedAt = performance.now();
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      check(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), READINESS_CHECK_TIMEOUT_MS);
      }),
    ]);
    return { status: 'ok', latencyMs: Math.round(performance.now() - startedAt) };
  } catch {
    return { status: 'error', latencyMs: Math.round(performance.now() - startedAt) };
  } finally {
    clearTimeout(timer);
  }
}

@ApiTags('health')
@Public()
@SkipThrottle()
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /** Liveness: the process is running. Does not touch dependencies. */
  @Get('live')
  @ApiOkResponse({ description: 'Processo ativo' })
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  /** Readiness: dependencies required to serve traffic are reachable. */
  @Get('ready')
  @ApiOkResponse({ schema: toOpenApiSchema(readinessResponseSchema) })
  @ApiServiceUnavailableResponse({ description: 'Alguma dependência está indisponível' })
  async ready(@Res({ passthrough: true }) response: Response): Promise<ReadinessResponse> {
    const [database, redis] = await Promise.all([
      timed(() => this.prisma.ping()),
      timed(() => this.redis.ping()),
    ]);
    const checks = { database, redis };
    const healthy = Object.values(checks).every((check) => check.status === 'ok');
    response.status(healthy ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE);
    return { status: healthy ? 'ok' : 'error', checks };
  }
}
