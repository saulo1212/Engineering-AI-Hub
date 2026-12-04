import { type CurrentUserResponse, currentUserResponseSchema } from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentPrincipal } from '../auth/current-principal.decorator.js';
import { IdentityRepository } from '../auth/identity.repository.js';
import { AuthorizationService } from '../authorization/authorization.service.js';
import { AppError } from '../common/errors/app-error.js';
import type { Principal } from '../common/http/request-context.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';

@ApiTags('users')
@Controller('me')
export class UsersController {
  constructor(
    private readonly identities: IdentityRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  @Get()
  @ApiOkResponse({ schema: toOpenApiSchema(currentUserResponseSchema) })
  async me(@CurrentPrincipal() principal: Principal): Promise<CurrentUserResponse> {
    const [user, snapshot] = await Promise.all([
      this.identities.findActiveUserById(principal.userId),
      this.authorization.getSnapshot(principal.userId),
    ]);
    if (!user) {
      throw AppError.unauthenticated();
    }
    return {
      ...user,
      organizations: snapshot.organizations.map((org) => ({
        id: org.organizationId,
        name: org.name,
        slug: org.slug,
        roles: [...org.roles],
        permissions: [...org.permissions],
      })),
    };
  }
}
