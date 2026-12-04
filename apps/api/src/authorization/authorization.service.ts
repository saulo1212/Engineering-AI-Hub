import type { PermissionCode } from '@eah/contracts';
import { Injectable } from '@nestjs/common';
import { AuditSink } from '../audit/audit.service.js';
import { AppError } from '../common/errors/app-error.js';
import { AccessRepository, type AccessSnapshot, type ProjectRecord } from './access.repository.js';

export interface AuthorizedProject extends ProjectRecord {
  readonly permissions: readonly PermissionCode[];
}

export interface AuthorizationContext {
  readonly userId: string;
  readonly correlationId: string;
}

/**
 * Computes effective permissions (docs/SECURITY.md §7–9).
 *
 * Rules:
 * 1. A user only sees projects of organizations where they hold an ACTIVE membership.
 * 2. Organization-scope role permissions apply to every project of that organization.
 * 3. Project-scope role permissions apply only to that project and only if the project
 *    membership belongs to the same organization as the project.
 * 4. Without `project.read` the project is reported as NOT FOUND (no existence leak).
 */
export function computeProjectPermissions(
  snapshot: AccessSnapshot,
  project: ProjectRecord,
): PermissionCode[] {
  const organization = snapshot.organizations.find(
    (org) => org.organizationId === project.organizationId,
  );
  if (!organization) {
    return [];
  }
  const granted = new Set<PermissionCode>(organization.permissions);
  for (const membership of snapshot.projectMemberships) {
    if (
      membership.projectId === project.id &&
      membership.organizationId === project.organizationId
    ) {
      for (const permission of membership.permissions) {
        granted.add(permission);
      }
    }
  }
  return [...granted].sort();
}

@Injectable()
export class AuthorizationService {
  constructor(
    private readonly access: AccessRepository,
    private readonly audit: AuditSink,
  ) {}

  getSnapshot(userId: string): Promise<AccessSnapshot> {
    return this.access.getSnapshot(userId);
  }

  async listAccessibleProjects(userId: string): Promise<AuthorizedProject[]> {
    const snapshot = await this.access.getSnapshot(userId);
    const organizationIds = snapshot.organizations
      .filter((org) => org.permissions.includes('project.read'))
      .map((org) => org.organizationId);
    const projectIds = snapshot.projectMemberships.map((membership) => membership.projectId);
    const projects = await this.access.findProjects({ projectIds, organizationIds });
    return projects
      .map((project) => ({ ...project, permissions: computeProjectPermissions(snapshot, project) }))
      .filter((project) => project.permissions.includes('project.read'));
  }

  /**
   * Loads a project and enforces `required`. Unknown or invisible projects yield 404;
   * visible projects lacking the permission yield 403. Denials are audited.
   */
  async authorizeProject(
    context: AuthorizationContext,
    projectId: string,
    required: PermissionCode,
  ): Promise<AuthorizedProject> {
    const [snapshot, project] = await Promise.all([
      this.access.getSnapshot(context.userId),
      this.access.findProjectById(projectId),
    ]);
    const permissions = project ? computeProjectPermissions(snapshot, project) : [];
    if (!project || !permissions.includes('project.read')) {
      await this.recordDenial(context, projectId, required, 'not_visible');
      throw AppError.notFound('Projeto');
    }
    if (!permissions.includes(required)) {
      await this.recordDenial(
        context,
        projectId,
        required,
        'missing_permission',
        project.organizationId,
      );
      throw AppError.forbidden();
    }
    return { ...project, permissions };
  }

  private async recordDenial(
    context: AuthorizationContext,
    projectId: string,
    permission: PermissionCode,
    reason: string,
    organizationId?: string,
  ): Promise<void> {
    await this.audit.record({
      action: 'authorization.denied',
      result: 'DENIED',
      resourceType: 'project',
      resourceId: projectId,
      userId: context.userId,
      // Only reference the organization/project when the project is visible to the
      // user; otherwise the IDs could be fabricated and violate foreign keys.
      ...(organizationId ? { organizationId, projectId } : {}),
      correlationId: context.correlationId,
      metadata: { permission, reason },
    });
  }
}
