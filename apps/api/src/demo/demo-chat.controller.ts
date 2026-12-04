import { randomUUID } from 'node:crypto';
import { type ChatStreamEvent, type DemoChatRequest, demoChatRequestSchema } from '@eah/contracts';
import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { CurrentPrincipal } from '../auth/current-principal.decorator.js';
import { AuthorizationService } from '../authorization/authorization.service.js';
import { AppError } from '../common/errors/app-error.js';
import {
  type AppRequest,
  getCorrelationId,
  type Principal,
} from '../common/http/request-context.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../common/validation/zod-validation.pipe.js';
import { AppConfig } from '../config/app-config.js';
import { buildDemoScript } from './demo-script.js';

const STREAM_CHUNK_DELAY_MS = 60;
const CHAT_RATE_LIMIT = { default: { limit: 20, ttl: 60_000 } };

function sseFrame(event: ChatStreamEvent): string {
  return `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
}

@ApiTags('demo')
@Controller('demo/chat')
export class DemoChatController {
  constructor(
    private readonly config: AppConfig,
    private readonly authorization: AuthorizationService,
  ) {}

  /**
   * Streams a scripted demonstration answer over Server-Sent Events. Available only
   * when DEMO_MODE=true and only for projects where the user holds `agent.execute`.
   * Stops promptly when the client disconnects (cancellation).
   */
  @Post()
  @Throttle(CHAT_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(demoChatRequestSchema) })
  @ApiOkResponse({ description: 'text/event-stream com eventos ChatStreamEvent' })
  async stream(
    @Body(new ZodValidationPipe(demoChatRequestSchema)) body: DemoChatRequest,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
    @Res() response: Response,
  ): Promise<void> {
    if (!this.config.env.DEMO_MODE) {
      throw AppError.featureUnavailable('Modo demonstração desabilitado.');
    }
    const project = await this.authorization.authorizeProject(
      { userId: principal.userId, correlationId: getCorrelationId(request) },
      body.projectId,
      'agent.execute',
    );

    let cancelled = false;
    response.on('close', () => {
      cancelled = true;
    });

    response.status(200);
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('X-Accel-Buffering', 'no');
    response.flushHeaders();

    const messageId = randomUUID();
    const events: ChatStreamEvent[] = [
      { type: 'message.started', messageId, mode: 'demo' },
      ...buildDemoScript(body.agentId, project.name),
      { type: 'message.completed', messageId },
    ];

    for (const event of events) {
      if (cancelled) {
        return;
      }
      response.write(sseFrame(event));
      await new Promise((resolve) => setTimeout(resolve, STREAM_CHUNK_DELAY_MS));
    }
    response.end();
  }
}
