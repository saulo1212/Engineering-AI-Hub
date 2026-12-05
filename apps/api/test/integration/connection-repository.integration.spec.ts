import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import {
  PrismaConnectionRepository,
  type PrivilegedAudit,
  type ProjectScope,
} from '../../src/integrations/connections/connection.repository.js';
import {
  integrationConfig,
  loadSeedIds,
  type SeedIds,
  uniqueSuffix,
} from './support/integration-context.js';

describe('PrismaConnectionRepository (integration)', () => {
  let prisma: PrismaService;
  let ids: SeedIds;
  let repository: PrismaConnectionRepository;
  let scope: ProjectScope;

  const audit = (action: string, userId = ids.userAdmin): PrivilegedAudit => ({
    action,
    correlationId: `it-${uniqueSuffix()}`,
    userId,
    metadata: { provider: 'GITHUB' },
  });

  const input = (name = `GitHub ${uniqueSuffix()}`) => ({
    provider: 'GITHUB' as const,
    name,
    description: null,
    baseUrl: null,
    secretProvider: 'env',
    secretReference: 'EAH_SECRET_GITHUB_SANDBOX',
    createdBy: ids.userAdmin,
  });

  beforeAll(async () => {
    prisma = new PrismaService(integrationConfig());
    ids = await loadSeedIds(prisma.client);
    repository = new PrismaConnectionRepository(prisma);
    scope = { organizationId: ids.orgDemo, projectId: ids.projectSitesDiag };
  });

  afterAll(async () => {
    await prisma.onApplicationShutdown();
  });

  it('creates the integration, credential reference, project link and audit event together', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));

    expect(created).toMatchObject({
      organizationId: ids.orgDemo,
      status: 'DISCONNECTED',
      accessMode: 'READ_ONLY',
      enabled: true,
      credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
    });
    const events = await prisma.client.auditEvent.findMany({
      where: { resourceId: created.id, action: 'integration.connection.create' },
    });
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      result: 'SUCCESS',
      resourceType: 'integration',
      organizationId: ids.orgDemo,
      projectId: ids.projectSitesDiag,
    });
    expect(await repository.findForProject(scope, created.id)).not.toBeNull();
    expect(
      await repository.findForProject(
        { organizationId: ids.orgDemo, projectId: ids.projectPortal },
        created.id,
      ),
    ).toBeNull();
  });

  it('rolls the whole write back when the audit event cannot be stored (fail-closed)', async () => {
    const name = `Rollback ${uniqueSuffix()}`;
    // A user id that does not exist violates the audit foreign key inside the transaction.
    await expect(
      repository.create(scope, input(name), audit('integration.connection.create', randomUUID())),
    ).rejects.toThrow();

    expect(await prisma.client.integration.count({ where: { name } })).toBe(0);
    expect(
      await prisma.client.integrationCredential.count({
        where: { integration: { name } },
      }),
    ).toBe(0);
  });

  it('rolls back a status change whose audit event fails', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));
    await expect(
      repository.setDisabled(
        scope,
        created.id,
        true,
        audit('integration.connection.disable', randomUUID()),
      ),
    ).rejects.toThrow();
    expect(await repository.findForProject(scope, created.id)).toMatchObject({
      status: 'DISCONNECTED',
      enabled: true,
    });
  });

  it('applies a check only while the tested credential is still active and enabled', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));
    const credentialId = created.credential?.id ?? '';
    const update = {
      status: 'CONNECTED' as const,
      lastHealthCheckAt: new Date(),
      lastErrorCode: null,
    };

    const rotated = await repository.replaceCredential(
      scope,
      created.id,
      { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_ROTATED' },
      audit('integration.credential.rotate'),
    );
    expect(rotated?.credential?.id).not.toBe(credentialId);
    expect(rotated?.credential?.rotatedAt).toBeInstanceOf(Date);
    // The test started with the old credential: its result must not be applied.
    expect(
      await repository.recordCheck(
        scope,
        created.id,
        credentialId,
        update,
        audit('integration.connection.test'),
      ),
    ).toBeNull();

    const applied = await repository.recordCheck(
      scope,
      created.id,
      rotated?.credential?.id ?? '',
      update,
      audit('integration.connection.test'),
    );
    expect(applied).toMatchObject({ status: 'CONNECTED', lastErrorCode: null });

    await repository.setDisabled(scope, created.id, true, audit('integration.connection.disable'));
    expect(
      await repository.recordCheck(
        scope,
        created.id,
        rotated?.credential?.id ?? '',
        update,
        audit('integration.connection.test'),
      ),
    ).toBeNull();
    expect(await repository.findForProject(scope, created.id)).toMatchObject({
      status: 'DISABLED',
    });
  });

  it('revokes the credential, keeping its history', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));
    const revoked = await repository.replaceCredential(
      scope,
      created.id,
      null,
      audit('integration.credential.revoke'),
    );
    expect(revoked).toMatchObject({ status: 'NOT_CONFIGURED', credential: null });
    expect(
      await repository.replaceCredential(
        scope,
        created.id,
        null,
        audit('integration.credential.revoke'),
      ),
    ).toBeNull();
    const history = await prisma.client.integrationCredential.findMany({
      where: { integrationId: created.id },
    });
    expect(history).toHaveLength(1);
    expect(history[0]?.revokedAt).toBeInstanceOf(Date);
  });

  it('enforces at most one active credential per integration', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));
    await expect(
      prisma.client.integrationCredential.create({
        data: {
          integrationId: created.id,
          secretProvider: 'env',
          secretReference: 'EAH_SECRET_SECOND',
        },
      }),
    ).rejects.toThrow();
  });

  it('rejects credential references that look like secret values', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));
    await repository.replaceCredential(
      scope,
      created.id,
      null,
      audit('integration.credential.revoke'),
    );
    await expect(
      prisma.client.integrationCredential.create({
        data: {
          integrationId: created.id,
          secretProvider: 'env',
          secretReference: 'ghp_value with spaces and "quotes"',
        },
      }),
    ).rejects.toThrow();
  });

  it('prevents linking a project to an integration of another organization', async () => {
    const created = await repository.create(scope, input(), audit('integration.connection.create'));
    await expect(
      prisma.client.projectIntegration.create({
        data: {
          organizationId: ids.orgOther,
          projectId: ids.projectIsolated,
          integrationId: created.id,
        },
      }),
    ).rejects.toThrow();
    expect(
      await repository.listForProject({
        organizationId: ids.orgOther,
        projectId: ids.projectIsolated,
      }),
    ).not.toContainEqual(expect.objectContaining({ id: created.id }));
  });
});
