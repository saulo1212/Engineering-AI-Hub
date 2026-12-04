import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import { seed } from './support/database-commands.js';
import { integrationConfig, loadSeedIds, type SeedIds } from './support/integration-context.js';
import { resolveIntegrationEnv } from './support/integration-env.js';

describe('PostgreSQL schema (integration)', () => {
  let prisma: PrismaService;
  let ids: SeedIds;

  beforeAll(async () => {
    prisma = new PrismaService(integrationConfig());
    ids = await loadSeedIds(prisma.client);
  });

  afterAll(async () => {
    await prisma.onApplicationShutdown();
  });

  it('has every migration applied and the pgvector extension enabled', async () => {
    const pending = await prisma.client.$queryRaw<{ count: bigint }[]>`
      SELECT count(*) AS count FROM _prisma_migrations WHERE finished_at IS NULL`;
    expect(pending[0]?.count).toBe(0n);

    const extensions = await prisma.client.$queryRaw<{ extname: string }[]>`
      SELECT extname FROM pg_extension WHERE extname = 'vector'`;
    expect(extensions).toHaveLength(1);
  });

  it('keeps the seed idempotent', async () => {
    const counts = () =>
      Promise.all([
        prisma.client.user.count(),
        prisma.client.organization.count(),
        prisma.client.project.count(),
        prisma.client.role.count(),
        prisma.client.permission.count(),
        prisma.client.rolePermission.count(),
        prisma.client.organizationMember.count(),
        prisma.client.projectMember.count(),
      ]);
    const before = await counts();
    seed(resolveIntegrationEnv().databaseUrl);
    expect(await counts()).toEqual(before);
  });

  describe('audit_events', () => {
    it('is append-only: UPDATE and DELETE are rejected by the trigger', async () => {
      const event = await prisma.client.auditEvent.create({
        data: {
          action: 'integration.test',
          result: 'SUCCESS',
          resourceType: 'test',
          correlationId: randomUUID(),
          metadata: {},
        },
      });

      await expect(
        prisma.client.auditEvent.update({ where: { id: event.id }, data: { result: 'DENIED' } }),
      ).rejects.toThrow(/append-only/);
      await expect(prisma.client.auditEvent.delete({ where: { id: event.id } })).rejects.toThrow(
        /append-only/,
      );
      expect(await prisma.client.auditEvent.findUnique({ where: { id: event.id } })).toMatchObject({
        result: 'SUCCESS',
      });
    });
  });

  describe('referential isolation', () => {
    it('rejects a project membership for a user outside the project organization', async () => {
      await expect(
        prisma.client.projectMember.create({
          data: {
            organizationId: ids.orgDemo,
            projectId: ids.projectPortal,
            userId: ids.userOutsider,
          },
        }),
      ).rejects.toThrow(/project_members_organization_id_user_id_fkey/);
    });

    it('rejects a project membership whose organization does not own the project', async () => {
      // The outsider belongs to orgOther, but the project belongs to orgDemo.
      await expect(
        prisma.client.projectMember.create({
          data: {
            organizationId: ids.orgOther,
            projectId: ids.projectPortal,
            userId: ids.userOutsider,
          },
        }),
      ).rejects.toThrow(/project_members_organization_id_project_id_fkey/);
    });
  });
});
