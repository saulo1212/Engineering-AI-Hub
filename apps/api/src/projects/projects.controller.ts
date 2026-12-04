import {
  type Project,
  type ProjectListResponse,
  projectListResponseSchema,
  projectSchema,
} from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentPrincipal } from '../auth/current-principal.decorator.js';
import {
  AuthorizationService,
  type AuthorizedProject,
} from '../authorization/authorization.service.js';
import { AuthorizedProjectParam } from '../authorization/project-permission.guard.js';
import { RequireProjectPermission } from '../authorization/require-project-permission.decorator.js';
import type { Principal } from '../common/http/request-context.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';

export function toProjectResponse(project: AuthorizedProject): Project {
  return {
    id: project.id,
    organizationId: project.organizationId,
    name: project.name,
    slug: project.slug,
    description: project.description,
    status: project.status,
    defaultBranch: project.defaultBranch,
    permissions: [...project.permissions],
  };
}

@ApiTags('projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly authorization: AuthorizationService) {}

  @Get()
  @ApiOkResponse({ schema: toOpenApiSchema(projectListResponseSchema) })
  async list(@CurrentPrincipal() principal: Principal): Promise<ProjectListResponse> {
    const projects = await this.authorization.listAccessibleProjects(principal.userId);
    return { items: projects.map(toProjectResponse) };
  }

  @Get(':projectId')
  @RequireProjectPermission('project.read')
  @ApiOkResponse({ schema: toOpenApiSchema(projectSchema) })
  @ApiNotFoundResponse({ description: 'Projeto inexistente ou sem acesso' })
  get(@AuthorizedProjectParam() project: AuthorizedProject): Project {
    return toProjectResponse(project);
  }
}
