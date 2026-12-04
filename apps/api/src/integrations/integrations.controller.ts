import {
  INTEGRATION_CATALOG,
  type IntegrationListResponse,
  integrationListResponseSchema,
} from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { RequireProjectPermission } from '../authorization/require-project-permission.decorator.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { AppConfig } from '../config/app-config.js';
import { DEMO_SIMULATED_PROVIDERS, demoLastSyncAt } from '../demo/demo-fixtures.js';

@ApiTags('integrations')
@Controller('projects/:projectId/integrations')
export class IntegrationsController {
  constructor(private readonly config: AppConfig) {}

  /**
   * Integration catalog for a project. Real connectors arrive in Phase 02, so live
   * mode reports every provider as NOT_CONFIGURED. Demo mode marks some providers
   * as SIMULATED — never as CONNECTED.
   */
  @Get()
  @RequireProjectPermission('integration.read')
  @ApiOkResponse({ schema: toOpenApiSchema(integrationListResponseSchema) })
  list(): IntegrationListResponse {
    const demo = this.config.env.DEMO_MODE;
    const lastSyncAt = demoLastSyncAt();
    return {
      mode: demo ? 'demo' : 'live',
      items: INTEGRATION_CATALOG.map((definition) => {
        const simulated = demo && DEMO_SIMULATED_PROVIDERS.has(definition.provider);
        return {
          ...definition,
          status: simulated ? 'SIMULATED' : 'NOT_CONFIGURED',
          lastSyncAt: simulated ? lastSyncAt : null,
        };
      }),
    };
  }
}
