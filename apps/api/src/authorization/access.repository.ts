import type { PermissionCode, RoleCode } from '@eah/contracts';
import { permissionCodeSchema, roleCodeSchema } from '@eah/contracts';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../infrastructure/prisma/prisma.service.js';

export interface OrganizationAccess {
  readonly organizationId: string;
  readonly name: string;
  readonly slug: string;
  readonly roles: readonly RoleCode[];
  readonly permissions: readonly PermissionCode[];
}

export interface ProjectMembershipAccess {
  readonly projectId: string;
  readonly organizationId: string;
  readonly permissions: readonly PermissionCode[];
}

/** Everything needed to compute a user's effective permissions. Only ACTIVE entities. */
export interface AccessSnapshot {
  readonly userId: string;
  readonly organizations: readonly OrganizationAccess[];
  readonly projectMemberships: readonly ProjectMembershipAccess[];
}

export interface ProjectRecord {
  readonly id: string;
  readonly organizationId: string;
  readonly name: string;
  readonly slug: string;
  readonly description: string | null;
  readonly status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  readonly defaultBranch: string | null;
}

export abstract class AccessRepository {
  abstract getSnapshot(userId: string): Promise<AccessSnapshot>;
  abstract findProjectById(projectId: string): Promise<ProjectRecord | null>;
  /** Non-deleted projects whose id is in `projectIds` OR whose organization is in `organizationIds`. */
  abstract findProjects(filter: {
    projectIds: readonly string[];
    organizationIds: readonly string[];
  }): Promise<ProjectRecord[]>;
}

const projectSelect = {
  id: true,
  organizationId: true,
  name: true,
  slug: true,
  description: true,
  status: true,
  defaultBranch: true,
} as const;

/** Ignores codes unknown to the current contract instead of trusting stored strings. */
function knownPermissions(codes: readonly string[]): PermissionCode[] {
  return codes.flatMap((code) => {
    const parsed = permissionCodeSchema.safeParse(code);
    return parsed.success ? [parsed.data] : [];
  });
}

function knownRoles(codes: readonly string[]): RoleCode[] {
  return codes.flatMap((code) => {
    const parsed = roleCodeSchema.safeParse(code);
    return parsed.success ? [parsed.data] : [];
  });
}

const rolesWithPermissions = {
  select: {
    role: {
      select: {
        code: true,
        permissions: { select: { permission: { select: { code: true } } } },
      },
    },
  },
} as const;

@Injectable()
export class PrismaAccessRepository extends AccessRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async getSnapshot(userId: string): Promise<AccessSnapshot> {
    const [organizationMembers, projectMembers] = await Promise.all([
      this.prisma.client.organizationMember.findMany({
        where: { userId, status: 'ACTIVE', organization: { status: 'ACTIVE', deletedAt: null } },
        select: {
          organization: { select: { id: true, name: true, slug: true } },
          roles: rolesWithPermissions,
        },
      }),
      this.prisma.client.projectMember.findMany({
        where: {
          userId,
          status: 'ACTIVE',
          project: { deletedAt: null },
          organizationMember: { status: 'ACTIVE' },
        },
        select: { projectId: true, organizationId: true, roles: rolesWithPermissions },
      }),
    ]);

    return {
      userId,
      organizations: organizationMembers.map((member) => ({
        organizationId: member.organization.id,
        name: member.organization.name,
        slug: member.organization.slug,
        roles: knownRoles(member.roles.map((r) => r.role.code)),
        permissions: knownPermissions(
          member.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.code)),
        ),
      })),
      projectMemberships: projectMembers.map((member) => ({
        projectId: member.projectId,
        organizationId: member.organizationId,
        permissions: knownPermissions(
          member.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.code)),
        ),
      })),
    };
  }

  findProjectById(projectId: string): Promise<ProjectRecord | null> {
    return this.prisma.client.project.findFirst({
      where: { id: projectId, deletedAt: null },
      select: projectSelect,
    });
  }

  findProjects(filter: {
    projectIds: readonly string[];
    organizationIds: readonly string[];
  }): Promise<ProjectRecord[]> {
    if (filter.projectIds.length === 0 && filter.organizationIds.length === 0) {
      return Promise.resolve([]);
    }
    return this.prisma.client.project.findMany({
      where: {
        deletedAt: null,
        OR: [
          { id: { in: [...filter.projectIds] } },
          { organizationId: { in: [...filter.organizationIds] } },
        ],
      },
      select: projectSelect,
      orderBy: { name: 'asc' },
    });
  }
}
