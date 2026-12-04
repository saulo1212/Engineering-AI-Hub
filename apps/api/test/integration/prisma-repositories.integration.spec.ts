import { randomUUID } from 'node:crypto';
import { SYSTEM_ROLES } from '@eah/contracts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaAuditSink } from '../../src/audit/audit.service.js';
import { PrismaIdentityRepository } from '../../src/auth/identity.repository.js';
import { PrismaAccessRepository } from '../../src/authorization/access.repository.js';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import {
  integrationConfig,
  loadSeedIds,
  SEED_EMAILS,
  type SeedIds,
  uniqueSuffix,
} from './support/integration-context.js';

const DEVELOPER_PERMISSIONS =
  SYSTEM_ROLES.find((role) => role.code === 'DEVELOPER')?.permissions ?? [];

describe('Prisma adapters (integration)', () => {
  let prisma: PrismaService;
  let ids: SeedIds;

  beforeAll(async () => {
    prisma = new PrismaService(integrationConfig());
    ids = await loadSeedIds(prisma.client);
  });

  afterAll(async () => {
    await prisma.onApplicationShutdown();
  });

  describe('PrismaIdentityRepository', () => {
    let repository: PrismaIdentityRepository;

    beforeAll(() => {
      repository = new PrismaIdentityRepository(prisma);
    });

    it('finds active users by email case-insensitively', async () => {
      const user = await repository.findActiveUserByEmail(SEED_EMAILS.dev.toUpperCase());
      expect(user).toMatchObject({ id: ids.userDev, email: SEED_EMAILS.dev });
    });

    it('never returns inactive or soft-deleted users', async () => {
      const suffix = uniqueSuffix();
      const inactive = await prisma.client.user.create({
        data: {
          email: `inactive-${suffix}@test.example.com`,
          name: 'Inactive',
          status: 'INACTIVE',
        },
      });
      const deleted = await prisma.client.user.create({
        data: {
          email: `deleted-${suffix}@test.example.com`,
          name: 'Deleted',
          deletedAt: new Date(),
        },
      });

      for (const user of [inactive, deleted]) {
        expect(await repository.findActiveUserById(user.id)).toBeNull();
        expect(await repository.findActiveUserByEmail(user.email)).toBeNull();
      }
      const listed = await repository.listActiveUsers(1_000);
      expect(listed.map((user) => user.id)).not.toContain(inactive.id);
      expect(listed.map((user) => user.id)).not.toContain(deleted.id);
    });

    it('persists the last login timestamp', async () => {
      const at = new Date('2026-01-02T03:04:05.000Z');
      await repository.touchLastLogin(ids.userAdmin, at);
      const stored = await prisma.client.user.findUniqueOrThrow({ where: { id: ids.userAdmin } });
      expect(stored.lastLoginAt?.toISOString()).toBe(at.toISOString());
    });
  });

  describe('PrismaAccessRepository', () => {
    let repository: PrismaAccessRepository;

    beforeAll(() => {
      repository = new PrismaAccessRepository(prisma);
    });

    it('builds the snapshot of an organization admin', async () => {
      const snapshot = await repository.getSnapshot(ids.userAdmin);
      expect(snapshot.organizations).toHaveLength(1);
      expect(snapshot.organizations[0]).toMatchObject({
        organizationId: ids.orgDemo,
        roles: ['ORGANIZATION_ADMIN'],
      });
    });

    it('builds the snapshot of a project member with project-scoped permissions only', async () => {
      const snapshot = await repository.getSnapshot(ids.userDev);
      expect(snapshot.organizations).toEqual([
        expect.objectContaining({ organizationId: ids.orgDemo, roles: [], permissions: [] }),
      ]);
      expect(snapshot.projectMemberships).toHaveLength(1);
      const membership = snapshot.projectMemberships[0];
      expect(membership).toMatchObject({
        projectId: ids.projectSitesDiag,
        organizationId: ids.orgDemo,
      });
      expect([...(membership?.permissions ?? [])].sort()).toEqual(
        [...DEVELOPER_PERMISSIONS].sort(),
      );
    });

    it('never leaks another organization into the snapshot', async () => {
      const snapshot = await repository.getSnapshot(ids.userOutsider);
      const organizationIds = snapshot.organizations.map((access) => access.organizationId);
      expect(organizationIds).toEqual([ids.orgOther]);
      for (const membership of snapshot.projectMemberships) {
        expect(membership.organizationId).toBe(ids.orgOther);
      }
    });

    it('drops revoked organization memberships and the project memberships under them', async () => {
      const suffix = uniqueSuffix();
      const user = await prisma.client.user.create({
        data: { email: `revoked-${suffix}@test.example.com`, name: 'Revoked' },
      });
      await prisma.client.organizationMember.create({
        data: { organizationId: ids.orgDemo, userId: user.id, status: 'REVOKED' },
      });
      await prisma.client.projectMember.create({
        data: { organizationId: ids.orgDemo, projectId: ids.projectSitesDiag, userId: user.id },
      });

      const snapshot = await repository.getSnapshot(user.id);
      expect(snapshot.organizations).toEqual([]);
      expect(snapshot.projectMemberships).toEqual([]);
    });

    it('excludes soft-deleted projects from lookups', async () => {
      const suffix = uniqueSuffix();
      const deleted = await prisma.client.project.create({
        data: {
          organizationId: ids.orgDemo,
          slug: `deleted-${suffix}`,
          name: `Deleted ${suffix}`,
          deletedAt: new Date(),
        },
      });

      expect(await repository.findProjectById(deleted.id)).toBeNull();
      const projects = await repository.findProjects({
        projectIds: [deleted.id],
        organizationIds: [ids.orgDemo],
      });
      expect(projects.map((project) => project.id)).not.toContain(deleted.id);
    });

    it('filters projects strictly by the given projects and organizations', async () => {
      const byProject = await repository.findProjects({
        projectIds: [ids.projectSitesDiag],
        organizationIds: [],
      });
      expect(byProject.map((project) => project.id)).toEqual([ids.projectSitesDiag]);

      const byOrganization = await repository.findProjects({
        projectIds: [],
        organizationIds: [ids.orgOther],
      });
      expect(byOrganization.every((project) => project.organizationId === ids.orgOther)).toBe(true);
      expect(byOrganization.map((project) => project.id)).toContain(ids.projectIsolated);

      expect(await repository.findProjects({ projectIds: [], organizationIds: [] })).toEqual([]);
    });
  });

  describe('PrismaAuditSink', () => {
    it('persists audit events with their context', async () => {
      const correlationId = randomUUID();
      await new PrismaAuditSink(prisma).record({
        action: 'integration.audit',
        result: 'DENIED',
        resourceType: 'project',
        resourceId: ids.projectPortal,
        correlationId,
        userId: ids.userDev,
        organizationId: ids.orgDemo,
        projectId: ids.projectPortal,
        metadata: { reason: 'integration-test' },
      });

      const events = await prisma.client.auditEvent.findMany({ where: { correlationId } });
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        action: 'integration.audit',
        result: 'DENIED',
        userId: ids.userDev,
        projectId: ids.projectPortal,
        metadata: { reason: 'integration-test' },
      });
    });
  });
});
