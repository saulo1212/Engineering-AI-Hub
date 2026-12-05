import { ConnectorError, type ConnectorTarget } from '@eah/connectors';
import type { DevUser } from '@eah/contracts';
import type { AuditEntry } from '../../src/audit/audit.service.js';
import { AuditSink } from '../../src/audit/audit.service.js';
import { type ActiveUser, IdentityRepository } from '../../src/auth/identity.repository.js';
import {
  type OidcAuthorizationRequest,
  type OidcChecks,
  OidcClient,
  type VerifiedOidcIdentity,
} from '../../src/auth/oidc/oidc-client.js';
import {
  type OidcTransaction,
  OidcTransactionStore,
} from '../../src/auth/oidc/oidc-transaction.store.js';
import { type SessionRecord, SessionStore } from '../../src/auth/session.store.js';
import {
  AccessRepository,
  type AccessSnapshot,
  type ProjectRecord,
} from '../../src/authorization/access.repository.js';
import {
  type ConnectionRecord,
  ConnectionRepository,
  type CreateConnectionInput,
  type PrivilegedAudit,
  type ProjectScope,
  type StatusUpdate,
} from '../../src/integrations/connections/connection.repository.js';
import {
  type ConnectionProbe,
  ConnectorFactory,
} from '../../src/integrations/connections/connector-factory.js';
import { PROJECTS, SNAPSHOTS, USERS } from './fixtures.js';

export class InMemorySessionStore extends SessionStore {
  readonly records = new Map<string, SessionRecord>();

  async save(tokenHash: string, record: SessionRecord): Promise<void> {
    this.records.set(tokenHash, record);
  }

  async find(tokenHash: string): Promise<SessionRecord | null> {
    return this.records.get(tokenHash) ?? null;
  }

  async delete(tokenHash: string): Promise<void> {
    this.records.delete(tokenHash);
  }
}

export class InMemoryIdentityRepository extends IdentityRepository {
  readonly users = new Map<string, ActiveUser>(USERS.map((user) => [user.id, user]));

  async findActiveUserById(userId: string): Promise<ActiveUser | null> {
    return this.users.get(userId) ?? null;
  }

  async findActiveUserByEmail(email: string): Promise<ActiveUser | null> {
    return (
      [...this.users.values()].find((user) => user.email.toLowerCase() === email.toLowerCase()) ??
      null
    );
  }

  /** Keys are `${issuer}|${subject}`, values are user ids. */
  readonly identities = new Map<string, string>();

  async findActiveUserByIdentity(issuer: string, subject: string): Promise<ActiveUser | null> {
    const userId = this.identities.get(`${issuer}|${subject}`);
    return userId ? (this.users.get(userId) ?? null) : null;
  }

  async listActiveUsers(limit: number): Promise<DevUser[]> {
    return [...this.users.values()]
      .slice(0, limit)
      .map(({ id, name, email }) => ({ id, name, email }));
  }

  async touchLastLogin(): Promise<void> {}
}

export class InMemoryAccessRepository extends AccessRepository {
  async getSnapshot(userId: string): Promise<AccessSnapshot> {
    return SNAPSHOTS[userId] ?? { userId, organizations: [], projectMemberships: [] };
  }

  async findProjectById(projectId: string): Promise<ProjectRecord | null> {
    return PROJECTS.find((project) => project.id === projectId) ?? null;
  }

  async findProjects(filter: {
    projectIds: readonly string[];
    organizationIds: readonly string[];
  }): Promise<ProjectRecord[]> {
    return PROJECTS.filter(
      (project) =>
        filter.projectIds.includes(project.id) ||
        filter.organizationIds.includes(project.organizationId),
    );
  }
}

export class RecordingAuditSink extends AuditSink {
  readonly entries: AuditEntry[] = [];

  async record(entry: AuditEntry): Promise<void> {
    this.entries.push(entry);
  }
}

export class InMemoryOidcTransactionStore extends OidcTransactionStore {
  readonly transactions = new Map<string, OidcTransaction>();

  async save(transactionId: string, transaction: OidcTransaction): Promise<void> {
    this.transactions.set(transactionId, transaction);
  }

  async take(transactionId: string): Promise<OidcTransaction | null> {
    const transaction = this.transactions.get(transactionId) ?? null;
    this.transactions.delete(transactionId);
    return transaction;
  }
}

/** Scripted relying party: returns `identity`, or throws `failure` when set. */
export class FakeOidcClient extends OidcClient {
  identity: VerifiedOidcIdentity = { issuer: 'https://idp.test', subject: 'subject-dev' };
  failure: Error | null = null;
  readonly completed: { callbackUrl: URL; checks: OidcChecks }[] = [];
  private counter = 0;

  async createAuthorizationRequest(): Promise<OidcAuthorizationRequest> {
    this.counter += 1;
    const checks: OidcChecks = {
      state: `state-${this.counter}`,
      nonce: `nonce-${this.counter}`,
      codeVerifier: 'v'.repeat(43),
    };
    return { url: new URL(`https://idp.test/authorize?state=${checks.state}`), checks };
  }

  async completeAuthorization(callbackUrl: URL, checks: OidcChecks): Promise<VerifiedOidcIdentity> {
    this.completed.push({ callbackUrl, checks });
    if (this.failure) throw this.failure;
    return this.identity;
  }
}

/**
 * In-memory `ConnectionRepository` with the same preconditions as the Prisma adapter.
 * Audit entries of privileged writes are appended to `audit` only when the write
 * succeeds; set `failAudit` to simulate an audit-store failure (fail-closed).
 */
export class InMemoryConnectionRepository extends ConnectionRepository {
  readonly records = new Map<string, ConnectionRecord & { projectId: string }>();
  readonly audit: AuditEntry[] = [];
  failAudit = false;
  private sequence = 0;

  async listForProject(scope: ProjectScope): Promise<ConnectionRecord[]> {
    return [...this.records.values()].filter((record) => inScope(record, scope));
  }

  async findForProject(
    scope: ProjectScope,
    connectionId: string,
  ): Promise<ConnectionRecord | null> {
    const record = this.records.get(connectionId);
    return record && inScope(record, scope) ? record : null;
  }

  async create(
    scope: ProjectScope,
    input: CreateConnectionInput,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord> {
    const id = this.nextId();
    const now = new Date();
    const record = {
      id,
      projectId: scope.projectId,
      organizationId: scope.organizationId,
      provider: input.provider,
      name: input.name,
      description: input.description,
      baseUrl: input.baseUrl,
      authenticationType: 'API_TOKEN' as const,
      status: 'DISCONNECTED' as const,
      accessMode: 'READ_ONLY' as const,
      enabled: true,
      lastHealthCheckAt: null,
      lastErrorCode: null,
      credential: {
        id: this.nextId(),
        secretProvider: input.secretProvider,
        secretReference: input.secretReference,
        createdAt: now,
        rotatedAt: null,
      },
      createdAt: now,
      updatedAt: now,
    };
    this.commit(scope, id, audit, () => this.records.set(id, record));
    return record;
  }

  async recordCheck(
    scope: ProjectScope,
    connectionId: string,
    credentialId: string,
    update: StatusUpdate,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null> {
    const record = await this.findForProject(scope, connectionId);
    if (!record || record.status === 'DISABLED' || record.credential?.id !== credentialId) {
      return null;
    }
    return this.update(scope, connectionId, audit, { ...update });
  }

  async setDisabled(
    scope: ProjectScope,
    connectionId: string,
    disabled: boolean,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null> {
    const record = await this.findForProject(scope, connectionId);
    if (!record || (record.status === 'DISABLED') === disabled) return null;
    return this.update(
      scope,
      connectionId,
      audit,
      disabled
        ? { status: 'DISABLED', enabled: false }
        : { status: 'DISCONNECTED', enabled: true, lastErrorCode: null },
    );
  }

  async replaceCredential(
    scope: ProjectScope,
    connectionId: string,
    replacement: { secretProvider: string; secretReference: string } | null,
    audit: PrivilegedAudit,
  ): Promise<ConnectionRecord | null> {
    const record = await this.findForProject(scope, connectionId);
    if (!record || (!replacement && !record.credential)) return null;
    const now = new Date();
    const credential = replacement
      ? {
          id: this.nextId(),
          ...replacement,
          createdAt: now,
          rotatedAt: record.credential ? now : null,
        }
      : null;
    const status =
      record.status === 'DISABLED' ? 'DISABLED' : replacement ? 'DISCONNECTED' : 'NOT_CONFIGURED';
    return this.update(scope, connectionId, audit, { credential, status, lastErrorCode: null });
  }

  private update(
    scope: ProjectScope,
    connectionId: string,
    audit: PrivilegedAudit,
    changes: Partial<ConnectionRecord>,
  ): ConnectionRecord {
    const current = this.records.get(connectionId);
    if (!current) throw new Error('missing record');
    const updated = { ...current, ...changes, updatedAt: new Date() };
    this.commit(scope, connectionId, audit, () => this.records.set(connectionId, updated));
    return updated;
  }

  /** Applies the change and its audit entry together, or neither. */
  private commit(
    scope: ProjectScope,
    connectionId: string,
    audit: PrivilegedAudit,
    apply: () => void,
  ): void {
    if (this.failAudit) {
      throw new Error('audit store unavailable');
    }
    apply();
    this.audit.push({
      ...audit,
      organizationId: scope.organizationId,
      projectId: scope.projectId,
      resourceType: 'integration',
      resourceId: connectionId,
      result: 'SUCCESS',
    });
  }

  private nextId(): string {
    this.sequence += 1;
    return `0190b000-0000-7000-8000-${this.sequence.toString(16).padStart(12, '0')}`;
  }
}

function inScope(record: { organizationId: string; projectId: string }, scope: ProjectScope) {
  return record.organizationId === scope.organizationId && record.projectId === scope.projectId;
}

/** Records connector targets and answers with a scripted outcome. */
export class FakeConnectorFactory extends ConnectorFactory {
  readonly targets: ConnectorTarget[] = [];
  readonly allowedHosts = new Set(['api.github.com']);
  outcome: { accountLogin: string } | ConnectorError = { accountLogin: 'eah-sandbox-bot' };

  assertAllowedBaseUrl(target: Pick<ConnectorTarget, 'provider' | 'baseUrl'>): void {
    const host = new URL(target.baseUrl ?? 'https://api.github.com').hostname;
    if (!this.allowedHosts.has(host)) {
      throw new ConnectorError('configuration', 'Integration host is not in the approved list.');
    }
  }

  async create(target: ConnectorTarget): Promise<ConnectionProbe> {
    this.targets.push(target);
    const outcome = this.outcome;
    return {
      validateConnection: async () => {
        if (outcome instanceof ConnectorError) throw outcome;
        return { accountLogin: outcome.accountLogin, accountType: 'User' };
      },
    };
  }
}
