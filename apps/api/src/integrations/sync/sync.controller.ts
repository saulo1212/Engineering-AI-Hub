import {
  type DiscoveredRepositoryListResponse,
  discoveredRepositoryListResponseSchema,
  type IntegrationSyncRun,
  integrationSyncRunSchema,
  type ProjectRepositoryListResponse,
  projectRepositoryListResponseSchema,
  type SyncRunListResponse,
  selectRepositoriesRequestSchema,
  startSyncRequestSchema,
  syncRunListResponseSchema,
  uuidSchema,
} from '@eah/contracts';
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Put, Req } from '@nestjs/common';
import { ApiAcceptedResponse, ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { z } from 'zod';
import { CurrentPrincipal } from '../../auth/current-principal.decorator.js';
import type { AuthorizedProject } from '../../authorization/authorization.service.js';
import { AuthorizedProjectParam } from '../../authorization/project-permission.guard.js';
import { RequireProjectPermission } from '../../authorization/require-project-permission.decorator.js';
import { AppError } from '../../common/errors/app-error.js';
import {
  type AppRequest,
  getCorrelationId,
  type Principal,
} from '../../common/http/request-context.js';
import { toOpenApiSchema } from '../../common/openapi/zod-openapi.js';
import { ZodValidationPipe } from '../../common/validation/zod-validation.pipe.js';
import type { ActorContext } from '../connections/connections.service.js';
import { SyncService } from './sync.service.js';

/** Each run calls the provider from the worker; keep requests modest. */
const SYNC_RATE_LIMIT = { default: { limit: 10, ttl: 60_000 } };
const SELECTION_RATE_LIMIT = { default: { limit: 30, ttl: 60_000 } };

/**
 * Discovery, repository selection and synchronization status of a connection
 * (ADR-0027). Starting a run needs `integration.synchronize`; changing the selection
 * needs `integration.configure`; reading needs `integration.read`.
 */
@ApiTags('integrations')
@Controller('projects/:projectId/integrations/connections/:connectionId')
export class SyncController {
  constructor(private readonly sync: SyncService) {}

  @Post('sync')
  @HttpCode(HttpStatus.ACCEPTED)
  @RequireProjectPermission('integration.synchronize')
  @Throttle(SYNC_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(startSyncRequestSchema) })
  @ApiAcceptedResponse({ schema: toOpenApiSchema(integrationSyncRunSchema) })
  start(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @Body(new ZodValidationPipe(startSyncRequestSchema)) body: z.output<
      typeof startSyncRequestSchema
    >,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<IntegrationSyncRun> {
    return this.sync.start(
      project,
      actorOf(principal, request),
      parseConnectionId(connectionId),
      body.type,
    );
  }

  @Get('sync-runs')
  @RequireProjectPermission('integration.read')
  @ApiOkResponse({ schema: toOpenApiSchema(syncRunListResponseSchema) })
  async runs(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
  ): Promise<SyncRunListResponse> {
    return { items: await this.sync.listRuns(project, parseConnectionId(connectionId)) };
  }

  @Get('discovered-repositories')
  @RequireProjectPermission('integration.read')
  @ApiOkResponse({ schema: toOpenApiSchema(discoveredRepositoryListResponseSchema) })
  async discovered(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
  ): Promise<DiscoveredRepositoryListResponse> {
    return { items: await this.sync.listDiscovered(project, parseConnectionId(connectionId)) };
  }

  @Get('repositories')
  @RequireProjectPermission('integration.read')
  @ApiOkResponse({ schema: toOpenApiSchema(projectRepositoryListResponseSchema) })
  async repositories(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
  ): Promise<ProjectRepositoryListResponse> {
    return { items: await this.sync.listRepositories(project, parseConnectionId(connectionId)) };
  }

  @Put('repositories')
  @RequireProjectPermission('integration.configure')
  @Throttle(SELECTION_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(selectRepositoriesRequestSchema) })
  @ApiOkResponse({ schema: toOpenApiSchema(projectRepositoryListResponseSchema) })
  async select(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @Body(new ZodValidationPipe(selectRepositoriesRequestSchema)) body: z.output<
      typeof selectRepositoriesRequestSchema
    >,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<ProjectRepositoryListResponse> {
    return {
      items: await this.sync.selectRepositories(
        project,
        actorOf(principal, request),
        parseConnectionId(connectionId),
        body.externalIds,
      ),
    };
  }
}

function actorOf(principal: Principal, request: AppRequest): ActorContext {
  return { userId: principal.userId, correlationId: getCorrelationId(request) };
}

function parseConnectionId(value: string): string {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) {
    throw AppError.notFound('Integração');
  }
  return parsed.data;
}
