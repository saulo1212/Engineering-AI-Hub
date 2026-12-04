import { type OrganizationListResponse, organizationListResponseSchema } from '@eah/contracts';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentPrincipal } from '../auth/current-principal.decorator.js';
import { AuthorizationService } from '../authorization/authorization.service.js';
import type { Principal } from '../common/http/request-context.js';
import { toOpenApiSchema } from '../common/openapi/zod-openapi.js';

@ApiTags('organizations')
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly authorization: AuthorizationService) {}

  /** Organizations where the current user holds an active membership. */
  @Get()
  @ApiOkResponse({ schema: toOpenApiSchema(organizationListResponseSchema) })
  async list(@CurrentPrincipal() principal: Principal): Promise<OrganizationListResponse> {
    const snapshot = await this.authorization.getSnapshot(principal.userId);
    return {
      items: snapshot.organizations.map((org) => ({
        id: org.organizationId,
        name: org.name,
        slug: org.slug,
      })),
    };
  }
}
