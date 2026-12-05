import {
  type ConnectionTestResponse,
  connectionTestResponseSchema,
  createConnectionRequestSchema,
  type IntegrationConnection,
  type IntegrationConnectionListResponse,
  integrationConnectionListResponseSchema,
  integrationConnectionSchema,
  rotateCredentialRequestSchema,
  uuidSchema,
} from '@eah/contracts';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Req,
} from '@nestjs/common';
import { ApiBody, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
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
import { type ActorContext, ConnectionsService } from './connections.service.js';

/** Outbound provider calls are expensive and rate limited upstream. */
const CONNECTION_TEST_RATE_LIMIT = { default: { limit: 10, ttl: 60_000 } };
const CONNECTION_WRITE_RATE_LIMIT = { default: { limit: 30, ttl: 60_000 } };

const connectionResponse = { schema: toOpenApiSchema(integrationConnectionSchema) };

/**
 * Integration connections of a project (Phase 02). Reading needs `integration.read`;
 * every change needs `integration.configure` and is audited fail-closed (ADR-0024).
 */
@ApiTags('integrations')
@Controller('projects/:projectId/integrations/connections')
export class ConnectionsController {
  constructor(private readonly connections: ConnectionsService) {}

  @Get()
  @RequireProjectPermission('integration.read')
  @ApiOkResponse({ schema: toOpenApiSchema(integrationConnectionListResponseSchema) })
  async list(
    @AuthorizedProjectParam() project: AuthorizedProject,
  ): Promise<IntegrationConnectionListResponse> {
    return { items: await this.connections.list(project) };
  }

  @Post()
  @RequireProjectPermission('integration.configure')
  @Throttle(CONNECTION_WRITE_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(createConnectionRequestSchema) })
  @ApiCreatedResponse(connectionResponse)
  create(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Body(new ZodValidationPipe(createConnectionRequestSchema)) body: z.output<
      typeof createConnectionRequestSchema
    >,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<IntegrationConnection> {
    return this.connections.create(project, actorOf(principal, request), body);
  }

  @Get(':connectionId')
  @RequireProjectPermission('integration.read')
  @ApiOkResponse(connectionResponse)
  get(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
  ): Promise<IntegrationConnection> {
    return this.connections.get(project, parseConnectionId(connectionId));
  }

  @Post(':connectionId/test')
  @HttpCode(HttpStatus.OK)
  @RequireProjectPermission('integration.configure')
  @Throttle(CONNECTION_TEST_RATE_LIMIT)
  @ApiOkResponse({ schema: toOpenApiSchema(connectionTestResponseSchema) })
  test(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<ConnectionTestResponse> {
    return this.connections.test(
      project,
      actorOf(principal, request),
      parseConnectionId(connectionId),
    );
  }

  @Post(':connectionId/disable')
  @HttpCode(HttpStatus.OK)
  @RequireProjectPermission('integration.configure')
  @Throttle(CONNECTION_WRITE_RATE_LIMIT)
  @ApiOkResponse(connectionResponse)
  disable(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<IntegrationConnection> {
    return this.connections.setDisabled(
      project,
      actorOf(principal, request),
      parseConnectionId(connectionId),
      true,
    );
  }

  @Post(':connectionId/enable')
  @HttpCode(HttpStatus.OK)
  @RequireProjectPermission('integration.configure')
  @Throttle(CONNECTION_WRITE_RATE_LIMIT)
  @ApiOkResponse(connectionResponse)
  enable(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<IntegrationConnection> {
    return this.connections.setDisabled(
      project,
      actorOf(principal, request),
      parseConnectionId(connectionId),
      false,
    );
  }

  @Put(':connectionId/credential')
  @RequireProjectPermission('integration.configure')
  @Throttle(CONNECTION_WRITE_RATE_LIMIT)
  @ApiBody({ schema: toOpenApiSchema(rotateCredentialRequestSchema) })
  @ApiOkResponse(connectionResponse)
  rotateCredential(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @Body(new ZodValidationPipe(rotateCredentialRequestSchema)) body: z.output<
      typeof rotateCredentialRequestSchema
    >,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<IntegrationConnection> {
    return this.connections.rotateCredential(
      project,
      actorOf(principal, request),
      parseConnectionId(connectionId),
      body.credential,
    );
  }

  @Delete(':connectionId/credential')
  @RequireProjectPermission('integration.configure')
  @Throttle(CONNECTION_WRITE_RATE_LIMIT)
  @ApiOkResponse(connectionResponse)
  revokeCredential(
    @AuthorizedProjectParam() project: AuthorizedProject,
    @Param('connectionId') connectionId: string,
    @CurrentPrincipal() principal: Principal,
    @Req() request: AppRequest,
  ): Promise<IntegrationConnection> {
    return this.connections.revokeCredential(
      project,
      actorOf(principal, request),
      parseConnectionId(connectionId),
    );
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
