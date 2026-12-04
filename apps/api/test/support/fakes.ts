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
