import { isConnectorError } from '@eah/connectors';
import type {
  ConnectionTestResponse,
  CreateConnectionRequest,
  CredentialReferenceInput,
  IntegrationConnection,
} from '@eah/contracts';
import { Injectable, Logger } from '@nestjs/common';
import { AuditSink } from '../../audit/audit.service.js';
import type { AuthorizedProject } from '../../authorization/authorization.service.js';
import { AppError } from '../../common/errors/app-error.js';
import {
  CONNECTION_AUDIT_RESOURCE,
  type ConnectionRecord,
  ConnectionRepository,
  type PrivilegedAudit,
  type ProjectScope,
} from './connection.repository.js';
import { ConnectorFactory } from './connector-factory.js';

/** Upper bound for a whole connection test, retries included. */
export const CONNECTION_TEST_TIMEOUT_MS = 30_000;

export const CONNECTION_AUDIT_ACTIONS = {
  create: 'integration.connection.create',
  test: 'integration.connection.test',
  disable: 'integration.connection.disable',
  enable: 'integration.connection.enable',
  rotateCredential: 'integration.credential.rotate',
  revokeCredential: 'integration.credential.revoke',
} as const;

export interface ActorContext {
  readonly userId: string;
  readonly correlationId: string;
}

/**
 * Management of integration connections for a project. Authorization is enforced
 * by the route guard (`integration.read` / `integration.configure`); this service
 * scopes every query to the authorized project and organization.
 */
@Injectable()
export class ConnectionsService {
  private readonly logger = new Logger(ConnectionsService.name);

  constructor(
    private readonly connections: ConnectionRepository,
    private readonly connectors: ConnectorFactory,
    private readonly audit: AuditSink,
  ) {}

  async list(project: AuthorizedProject): Promise<IntegrationConnection[]> {
    const records = await this.connections.listForProject(scopeOf(project));
    return records.map(toConnection);
  }

  async get(project: AuthorizedProject, connectionId: string): Promise<IntegrationConnection> {
    return toConnection(await this.load(project, connectionId));
  }

  async create(
    project: AuthorizedProject,
    actor: ActorContext,
    request: CreateConnectionRequest,
  ): Promise<IntegrationConnection> {
    const baseUrl = request.baseUrl ? normalizeBaseUrl(request.baseUrl) : null;
    try {
      this.connectors.assertAllowedBaseUrl({ provider: request.provider, baseUrl });
    } catch (error) {
      if (!isConnectorError(error)) throw error;
      await this.audit.record({
        action: CONNECTION_AUDIT_ACTIONS.create,
        result: 'DENIED',
        resourceType: CONNECTION_AUDIT_RESOURCE,
        correlationId: actor.correlationId,
        userId: actor.userId,
        organizationId: project.organizationId,
        projectId: project.id,
        metadata: { provider: request.provider, reason: 'host_not_allowed' },
      });
      throw AppError.validation([
        { path: 'baseUrl', message: 'O host informado não está na lista de hosts aprovados.' },
      ]);
    }
    const record = await this.connections.create(
      scopeOf(project),
      {
        provider: request.provider,
        name: request.name,
        description: request.description ?? null,
        baseUrl,
        secretProvider: request.credential.secretProvider,
        secretReference: request.credential.secretReference,
        createdBy: actor.userId,
      },
      privileged(actor, CONNECTION_AUDIT_ACTIONS.create, {
        provider: request.provider,
        customBaseUrl: baseUrl !== null,
        secretProvider: request.credential.secretProvider,
      }),
    );
    return toConnection(record);
  }

  /**
   * Calls the provider with the stored credential reference and records the outcome.
   * Provider failures are a result (status ERROR + error kind), not an API error.
   */
  async test(
    project: AuthorizedProject,
    actor: ActorContext,
    connectionId: string,
  ): Promise<ConnectionTestResponse> {
    const current = await this.load(project, connectionId);
    if (current.status === 'DISABLED') {
      throw AppError.conflict('A integração está desabilitada.');
    }
    const credential = current.credential;
    if (!credential) {
      throw AppError.conflict('A integração não possui credencial ativa.');
    }

    const checkedAt = new Date();
    let accountLogin: string | null = null;
    let errorCode: string | null = null;
    try {
      const connector = await this.connectors.create({
        provider: current.provider,
        baseUrl: current.baseUrl,
        credential: {
          secretProvider: credential.secretProvider,
          secretReference: credential.secretReference,
        },
      });
      const info = await connector.validateConnection({
        signal: AbortSignal.timeout(CONNECTION_TEST_TIMEOUT_MS),
      });
      accountLogin = info.accountLogin;
    } catch (error) {
      errorCode = isConnectorError(error) ? error.kind : 'unknown';
      if (!isConnectorError(error)) {
        this.logger.error(
          { err: error, correlationId: actor.correlationId, connectionId },
          'Unexpected connection test failure',
        );
      }
    }

    const updated = await this.connections.recordCheck(
      scopeOf(project),
      connectionId,
      credential.id,
      {
        status: errorCode ? 'ERROR' : 'CONNECTED',
        lastHealthCheckAt: checkedAt,
        lastErrorCode: errorCode,
      },
      privileged(actor, CONNECTION_AUDIT_ACTIONS.test, {
        provider: current.provider,
        succeeded: errorCode === null,
        ...(errorCode ? { errorCode } : {}),
      }),
    );
    if (!updated) {
      throw AppError.conflict('A integração foi alterada durante o teste. Tente novamente.');
    }
    return {
      connection: toConnection(updated),
      succeeded: errorCode === null,
      accountLogin,
      checkedAt: checkedAt.toISOString(),
    };
  }

  async setDisabled(
    project: AuthorizedProject,
    actor: ActorContext,
    connectionId: string,
    disabled: boolean,
  ): Promise<IntegrationConnection> {
    const current = await this.load(project, connectionId);
    const action = disabled ? CONNECTION_AUDIT_ACTIONS.disable : CONNECTION_AUDIT_ACTIONS.enable;
    const updated = await this.connections.setDisabled(
      scopeOf(project),
      connectionId,
      disabled,
      privileged(actor, action, { provider: current.provider, previousStatus: current.status }),
    );
    if (!updated) {
      throw AppError.conflict(
        disabled ? 'A integração já está desabilitada.' : 'A integração não está desabilitada.',
      );
    }
    return toConnection(updated);
  }

  async rotateCredential(
    project: AuthorizedProject,
    actor: ActorContext,
    connectionId: string,
    credential: CredentialReferenceInput,
  ): Promise<IntegrationConnection> {
    const current = await this.load(project, connectionId);
    const updated = await this.connections.replaceCredential(
      scopeOf(project),
      connectionId,
      credential,
      privileged(actor, CONNECTION_AUDIT_ACTIONS.rotateCredential, {
        provider: current.provider,
        secretProvider: credential.secretProvider,
        hadActiveCredential: current.credential !== null,
      }),
    );
    if (!updated) {
      throw AppError.conflict('A credencial foi alterada por outra operação. Tente novamente.');
    }
    return toConnection(updated);
  }

  async revokeCredential(
    project: AuthorizedProject,
    actor: ActorContext,
    connectionId: string,
  ): Promise<IntegrationConnection> {
    const current = await this.load(project, connectionId);
    if (!current.credential) {
      throw AppError.conflict('A integração não possui credencial ativa.');
    }
    const updated = await this.connections.replaceCredential(
      scopeOf(project),
      connectionId,
      null,
      privileged(actor, CONNECTION_AUDIT_ACTIONS.revokeCredential, {
        provider: current.provider,
      }),
    );
    if (!updated) {
      throw AppError.conflict('A credencial foi alterada por outra operação. Tente novamente.');
    }
    return toConnection(updated);
  }

  private async load(project: AuthorizedProject, connectionId: string): Promise<ConnectionRecord> {
    const record = await this.connections.findForProject(scopeOf(project), connectionId);
    if (!record) {
      throw AppError.notFound('Integração');
    }
    return record;
  }
}

function scopeOf(project: AuthorizedProject): ProjectScope {
  return { organizationId: project.organizationId, projectId: project.id };
}

function privileged(
  actor: ActorContext,
  action: string,
  metadata: Readonly<Record<string, string | number | boolean>>,
): PrivilegedAudit {
  return { action, correlationId: actor.correlationId, userId: actor.userId, metadata };
}

/** Stores base URLs without a trailing slash, so equal URLs compare equal. */
function normalizeBaseUrl(value: string): string {
  const url = new URL(value);
  return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
}

export function toConnection(record: ConnectionRecord): IntegrationConnection {
  return {
    id: record.id,
    provider: record.provider,
    name: record.name,
    description: record.description,
    baseUrl: record.baseUrl,
    authenticationType: record.authenticationType,
    status: record.status,
    accessMode: record.accessMode,
    enabled: record.enabled,
    lastHealthCheckAt: record.lastHealthCheckAt?.toISOString() ?? null,
    lastErrorCode: record.lastErrorCode,
    credential: record.credential
      ? {
          secretProvider: record.credential.secretProvider,
          secretReference: record.credential.secretReference,
          createdAt: record.credential.createdAt.toISOString(),
          rotatedAt: record.credential.rotatedAt?.toISOString() ?? null,
        }
      : null,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
