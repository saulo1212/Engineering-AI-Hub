import { AGENT_CATALOG, type AgentListResponse, agentListResponseSchema } from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { AppConfig } from '../config/app-config.js';

@ApiTags('agents')
@Controller('agents')
export class AgentsController {
  constructor(private readonly config: AppConfig) {}

  /**
   * Agent catalog. No agent is functional in Phase 01: availability is `DEMO`
   * (scripted demonstration) when demo mode is on, otherwise `PLANNED`.
   */
  @Get()
  @ApiOkResponse({ schema: toOpenApiSchema(agentListResponseSchema) })
  list(): AgentListResponse {
    const availability = this.config.env.DEMO_MODE ? 'DEMO' : 'PLANNED';
    return {
      items: AGENT_CATALOG.map((agent) => ({ ...agent, availability })),
    };
  }
}
