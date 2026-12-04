import { type KnowledgeSummaryResponse, knowledgeSummaryResponseSchema } from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AuthorizedProject } from '../authorization/authorization.service.js';
import { AuthorizedProjectParam } from '../authorization/project-permission.guard.js';
import { RequireProjectPermission } from '../authorization/require-project-permission.decorator.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { AppConfig } from '../config/app-config.js';
import { DEMO_KNOWLEDGE_SUMMARY, demoLastSyncAt } from '../demo/demo-fixtures.js';

@ApiTags('knowledge')
@Controller('projects/:projectId/knowledge')
export class KnowledgeController {
  constructor(private readonly config: AppConfig) {}

  /** Indexed context summary. The Knowledge Engine arrives in Phase 03: live mode reports zero. */
  @Get('summary')
  @RequireProjectPermission('knowledge.read')
  @ApiOkResponse({ schema: toOpenApiSchema(knowledgeSummaryResponseSchema) })
  summary(@AuthorizedProjectParam() project: AuthorizedProject): KnowledgeSummaryResponse {
    if (this.config.env.DEMO_MODE) {
      return {
        mode: 'demo',
        projectId: project.id,
        ...DEMO_KNOWLEDGE_SUMMARY,
        lastIndexedAt: demoLastSyncAt(),
      };
    }
    return {
      mode: 'live',
      projectId: project.id,
      repositories: 0,
      documents: 0,
      chunks: 0,
      lastIndexedAt: null,
    };
  }
}
