import type { PermissionCode } from '@eah/contracts';
import { uuidSchema } from '@eah/contracts';
import {
  type CanActivate,
  createParamDecorator,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppError } from '../common/errors/app-error.js';
import { type AppRequest, getCorrelationId } from '../common/http/request-context.js';
import { AuthorizationService, type AuthorizedProject } from './authorization.service.js';

export const PROJECT_PERMISSION_KEY = 'authorization:projectPermission';

interface ProjectScopedRequest extends AppRequest {
  authorizedProject?: AuthorizedProject;
}

@Injectable()
export class ProjectPermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorization: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.get<PermissionCode | undefined>(
      PROJECT_PERMISSION_KEY,
      context.getHandler(),
    );
    const request = context.switchToHttp().getRequest<ProjectScopedRequest>();
    if (!permission || !request.principal) {
      // Misconfiguration or missing authentication: fail closed.
      throw AppError.forbidden();
    }
    const projectId = uuidSchema.safeParse(request.params.projectId);
    if (!projectId.success) {
      throw AppError.notFound('Projeto');
    }
    request.authorizedProject = await this.authorization.authorizeProject(
      { userId: request.principal.userId, correlationId: getCorrelationId(request) },
      projectId.data,
      permission,
    );
    return true;
  }
}

export const AuthorizedProjectParam = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<ProjectScopedRequest>();
    if (!request.authorizedProject) {
      throw AppError.forbidden();
    }
    return request.authorizedProject;
  },
);
