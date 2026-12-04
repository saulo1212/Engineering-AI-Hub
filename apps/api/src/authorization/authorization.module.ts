import { Global, Module } from '@nestjs/common';
import { AccessRepository, PrismaAccessRepository } from './access.repository.js';
import { AuthorizationService } from './authorization.service.js';
import { ProjectPermissionGuard } from './project-permission.guard.js';

@Global()
@Module({
  providers: [
    AuthorizationService,
    ProjectPermissionGuard,
    { provide: AccessRepository, useClass: PrismaAccessRepository },
  ],
  exports: [AuthorizationService, ProjectPermissionGuard, AccessRepository],
})
export class AuthorizationModule {}
