import {
  CONNECTION_PROVIDERS,
  type ConnectionProvider,
  type ConnectionStatus,
} from '@eah/contracts';
import type { Prisma } from '@eah/database';
import { Injectable } from '@nestjs/common';
import { type AuditEntry, toAuditEventData } from '../../audit/audit.service.js';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';

export interface ConnectionCredentialRecord {
  readonly id: string;
  readonly secretProvider: string;
  readonly secretReference: string;
  readonly createdAt: Date;
  readonly rotatedAt: Date | null;
}

/** An integration as seen from one project (joined with its project link). */
export interface ConnectionRecord {
  readonly id: string;
  readonly organizationId: string;
  readonly provider: ConnectionProvider;
  readonly name: string;
  readonly description: string | null;
  readonly baseUrl: string | null;
  readonly authenticationType: 'API_TOKEN';
  readonly status: ConnectionStatus;
  readonly accessMode: 'READ_ONLY' | 'APPROVAL_REQUIRED';
  readonly enabled: boolean;
  readonly lastHealthCheckAt: Date | null;
  readonly lastErrorCode: string | null;
  readonly credential: ConnectionCredentialRecord | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ProjectScope {
  readonly organizationId: string;
  readonly projectId: string;
}

export interface CreateConnectionInput {
  readonly provider: ConnectionProvider;
  readonly name: string;
  readonly description: string | null;
  readonly baseUrl: string | null;
  readonly secretProvider: string;
  readonly secretReference: string;
  readonly createdBy: string;
}

export interface StatusUpdate {
  readonly status: ConnectionStatus;
  readonly lastHealthCheckAt: Date;
  readonly lastErrorCode: string | null;
}

/** Audit details for a privileged write; ids are filled in by the repository. */
export type PrivilegedAudit = Omit<AuditEntry, 'resourceType' | 'resourceId' | 'result'>;

/**
 * Persistence of integration connections. Every mutation writes its audit event in
 * the same database transaction: if the audit insert fails, the change is rolled
 * back (fail-closed for privileged writes, ADR-0024).
 *
 * Mutations return `null` when the connection is not linked to the project, or when
 * the state precondition (e.g. "not disabled") no longer holds.
 */
export abstract class ConnectionRepository {
  abstract listForProject(scope: ProjectScope): Promise<ConnectionRecord[]>;
  abstract findForProject(
    scope: ProjectScope,
    connectionId: string,
  ): Promise<ConnectionRecord | null>;
  abstract create(
    scope: ProjectScope,
    input: CreateConnectionInput,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord>;
  /** Applies a connection test result unless the connection was disabled or its credential changed meanwhile. */
  abstract recordCheck(
    scope: ProjectScope,
    connectionId: string,
    credentialId: string,
    update: StatusUpdate,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null>;
  abstract setDisabled(
    scope: ProjectScope,
    connectionId: string,
    disabled: boolean,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null>;
  /** Revokes the active credential and, when `replacement` is given, activates it. */
  abstract replaceCredential(
    scope: ProjectScope,
    connectionId: string,
    replacement: { secretProvider: string; secretReference: string } | null,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null>;
}

export const CONNECTION_AUDIT_RESOURCE = 'integration';

const connectionInclude = {
  integration: {
    include: { credentials: { where: { revokedAt: null }, take: 1 } },
  },
} satisfies Prisma.ProjectIntegrationInclude;

type ProjectIntegrationRow = Prisma.ProjectIntegrationGetPayload<{
  include: typeof connectionInclude;
}>;

function linkWhere(
  scope: ProjectScope,
  connectionId?: string,
): Prisma.ProjectIntegrationWhereInput {
  return {
    organizationId: scope.organizationId,
    projectId: scope.projectId,
    ...(connectionId ? { integrationId: connectionId } : {}),
    integration: { deletedAt: null, provider: { in: [...CONNECTION_PROVIDERS] } },
  };
}

function toRecord(row: ProjectIntegrationRow): ConnectionRecord {
  const { integration } = row;
  const credential = integration.credentials[0];
  return {
    id: integration.id,
    organizationId: integration.organizationId,
    // Narrowed by the `provider in CONNECTION_PROVIDERS` filter of every query.
    provider: integration.provider as ConnectionProvider,
    name: integration.name,
    description: integration.description,
    baseUrl: integration.baseUrl,
    authenticationType: 'API_TOKEN',
    status: integration.status,
    accessMode: row.accessMode,
    enabled: row.enabled,
    lastHealthCheckAt: integration.lastHealthCheckAt,
    lastErrorCode: integration.lastErrorCode,
    credential: credential
      ? {
          id: credential.id,
          secretProvider: credential.secretProvider,
          secretReference: credential.secretReference,
          createdAt: credential.createdAt,
          rotatedAt: credential.rotatedAt,
        }
      : null,
    createdAt: integration.createdAt,
    updatedAt: integration.updatedAt,
  };
}

function auditData(
  audit: PrivilegedAudit,
  scope: ProjectScope,
  connectionId: string,
): Prisma.AuditEventUncheckedCreateInput {
  return toAuditEventData({
    ...audit,
    organizationId: scope.organizationId,
    projectId: scope.projectId,
    resourceType: CONNECTION_AUDIT_RESOURCE,
    resourceId: connectionId,
    result: 'SUCCESS',
  });
}

@Injectable()
export class PrismaConnectionRepository extends ConnectionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async listForProject(scope: ProjectScope): Promise<ConnectionRecord[]> {
    const rows = await this.prisma.client.projectIntegration.findMany({
      where: linkWhere(scope),
      include: connectionInclude,
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toRecord);
  }

  async findForProject(
    scope: ProjectScope,
    connectionId: string,
  ): Promise<ConnectionRecord | null> {
    return this.find(this.prisma.client, scope, connectionId);
  }

  async create(
    scope: ProjectScope,
    input: CreateConnectionInput,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord> {
    return this.prisma.client.$transaction(async (tx) => {
      const integration = await tx.integration.create({
        data: {
          organizationId: scope.organizationId,
          provider: input.provider,
          name: input.name,
          description: input.description,
          baseUrl: input.baseUrl,
          authenticationType: 'API_TOKEN',
          status: 'DISCONNECTED',
          createdBy: input.createdBy,
          credentials: {
            create: {
              secretProvider: input.secretProvider,
              secretReference: input.secretReference,
            },
          },
        },
      });
      await tx.projectIntegration.create({
        data: {
          organizationId: scope.organizationId,
          projectId: scope.projectId,
          integrationId: integration.id,
          accessMode: 'READ_ONLY',
        },
      });
      await tx.auditEvent.create({ data: auditData(audit, scope, integration.id) });
      const created = await this.find(tx, scope, integration.id);
      if (!created) {
        throw new Error('Created connection is not visible inside its transaction.');
      }
      return created;
    });
  }

  async recordCheck(
    scope: ProjectScope,
    connectionId: string,
    credentialId: string,
    update: StatusUpdate,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null> {
    return this.prisma.client.$transaction(async (tx) => {
      const { count } = await tx.integration.updateMany({
        where: {
          id: connectionId,
          organizationId: scope.organizationId,
          deletedAt: null,
          status: { not: 'DISABLED' },
          credentials: { some: { id: credentialId, revokedAt: null } },
          projectIntegrations: { some: { projectId: scope.projectId } },
        },
        data: update,
      });
      if (count === 0) return null;
      await tx.auditEvent.create({ data: auditData(audit, scope, connectionId) });
      return this.find(tx, scope, connectionId);
    });
  }

  async setDisabled(
    scope: ProjectScope,
    connectionId: string,
    disabled: boolean,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null> {
    return this.prisma.client.$transaction(async (tx) => {
      const { count } = await tx.integration.updateMany({
        where: {
          id: connectionId,
          organizationId: scope.organizationId,
          deletedAt: null,
          status: disabled ? { not: 'DISABLED' } : 'DISABLED',
          projectIntegrations: { some: { projectId: scope.projectId } },
        },
        // Re-enabling requires a new connection test before the status is trusted again.
        data: disabled ? { status: 'DISABLED' } : { status: 'DISCONNECTED', lastErrorCode: null },
      });
      if (count === 0) return null;
      await tx.projectIntegration.update({
        where: {
          projectId_integrationId: { projectId: scope.projectId, integrationId: connectionId },
        },
        data: { enabled: !disabled },
      });
      await tx.auditEvent.create({ data: auditData(audit, scope, connectionId) });
      return this.find(tx, scope, connectionId);
    });
  }

  async replaceCredential(
    scope: ProjectScope,
    connectionId: string,
    replacement: { secretProvider: string; secretReference: string } | null,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null> {
    return this.prisma.client.$transaction(async (tx) => {
      const current = await this.find(tx, scope, connectionId);
      if (!current || (!replacement && !current.credential)) return null;
      const now = new Date();
      if (current.credential) {
        // Guarded by `revokedAt: null`: a concurrent revocation makes this a no-op.
        const { count } = await tx.integrationCredential.updateMany({
          where: { id: current.credential.id, revokedAt: null },
          data: { revokedAt: now },
        });
        if (count === 0) return null;
      }
      if (replacement) {
        await tx.integrationCredential.create({
          data: {
            integrationId: connectionId,
            secretProvider: replacement.secretProvider,
            secretReference: replacement.secretReference,
            rotatedAt: current.credential ? now : null,
          },
        });
      }
      await tx.integration.update({
        where: { id: connectionId },
        data:
          current.status === 'DISABLED'
            ? { lastErrorCode: null }
            : { status: replacement ? 'DISCONNECTED' : 'NOT_CONFIGURED', lastErrorCode: null },
      });
      await tx.auditEvent.create({ data: auditData(audit, scope, connectionId) });
      return this.find(tx, scope, connectionId);
    });
  }

  private async find(
    client: Prisma.TransactionClient,
    scope: ProjectScope,
    connectionId: string,
  ): Promise<ConnectionRecord | null> {
    const row = await client.projectIntegration.findFirst({
      where: linkWhere(scope, connectionId),
      include: connectionInclude,
    });
    return row ? toRecord(row) : null;
  }
}
