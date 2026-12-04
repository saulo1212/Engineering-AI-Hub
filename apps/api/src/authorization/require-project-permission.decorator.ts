import type { PermissionCode } from '@eah/contracts';
import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';

import { PROJECT_PERMISSION_KEY, ProjectPermissionGuard } from './project-permission.guard.js';

/**
 * Requires `permission` on the project identified by the `:projectId` route param.
 * The authorized project is exposed to handlers via `@AuthorizedProjectParam()`.
 */
export const RequireProjectPermission = (permission: PermissionCode) =>
  applyDecorators(
    SetMetadata(PROJECT_PERMISSION_KEY, permission),
    UseGuards(ProjectPermissionGuard),
  );
