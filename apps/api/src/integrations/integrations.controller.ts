import {
  INTEGRATION_CATALOG,
  type IntegrationListResponse,
  type IntegrationStatus,
  integrationListResponseSchema,
} from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import type { AuthorizedProject } from '../authorization/authorization.service.js';
import { AuthorizedProjectParam } from '../authorization/project-permission.guard.js';
import { RequireProjectPermission } from '../authorization/require-project-permission.decorator.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';
import { AppConfig } from '../config/app-config.js';
import { DEMO_SIMULATED_PROVIDERS, demoLastSyncAt } from '../demo/demo-fixtures.js';
import {
  type ConnectionRecord,
  ConnectionRepository,
} from './connections/connection.repository.js';

@ApiTags('integrations')
@Controller('projects/:projectId/integrations')
export class IntegrationsController {
  constructor(
    private readonly config: AppConfig,
    private readonly connections: ConnectionRepository,
  ) {}

  /**
   * Integration catalog for a project. Providers with configured connections report
   * their real status (CONNECTED or ERROR). Demo mode marks some of the remaining
   * providers as SIMULATED — never as CONNECTED.
   */
  @Get()
  @RequireProjectPermission('integration.read')
  @ApiOkResponse({ schema: toOpenApiSchema(integrationListResponseSchema) })
  async list(
    @AuthorizedProjectParam() project: AuthorizedProject,
  ): Promise<IntegrationListResponse> {
    const demo = this.config.env.DEMO_MODE;
    const lastSyncAt = demoLastSyncAt();
    const connections = await this.connections.listForProject({
      organizationId: project.organizationId,
      projectId: project.id,
    });
    return {
      mode: demo ? 'demo' : 'live',
      items: INTEGRATION_CATALOG.map((definition) => {
        const live = liveStatus(
          connections.filter((connection) => connection.provider === definition.provider),
        );
        if (live) {
          // Synchronization arrives in a later increment; no sync time to report yet.
          return { ...definition, status: live, lastSyncAt: null };
        }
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

/** Aggregates the enabled connections of one provider into a catalog status. */
function liveStatus(connections: readonly ConnectionRecord[]): IntegrationStatus | null {
  const enabled = connections.filter((connection) => connection.status !== 'DISABLED');
  if (enabled.some((connection) => connection.status === 'CONNECTED')) return 'CONNECTED';
  if (enabled.some((connection) => ['ERROR', 'DEGRADED'].includes(connection.status))) {
    return 'ERROR';
  }
  return null;
}
