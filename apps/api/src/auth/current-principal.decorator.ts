import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { AppError } from '../common/errors/app-error.js';
import type { AppRequest, Principal } from '../common/http/request-context.js';

/** Injects the authenticated principal. Fails closed if the guard did not run. */
export const CurrentPrincipal = createParamDecorator(
  (_data: unknown, context: ExecutionContext): Principal => {
    const request = context.switchToHttp().getRequest<AppRequest>();
    if (!request.principal) {
      throw AppError.unauthenticated();
    }
    return request.principal;
  },
);
