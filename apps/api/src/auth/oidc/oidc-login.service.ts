import { randomBytes } from 'node:crypto';
import { type OidcLoginError, safeRedirectPath } from '@eah/contracts';
import { Injectable, Logger } from '@nestjs/common';
import { AuditSink } from '../../audit/audit.service.js';
import { IdentityRepository } from '../identity.repository.js';
import { type IssuedSession, SessionService } from '../session.service.js';
import {
  OidcClient,
  OidcProviderUnavailableError,
  type VerifiedOidcIdentity,
} from './oidc-client.js';
import { OidcTransactionStore } from './oidc-transaction.store.js';

/** Time allowed between leaving for the provider and coming back to the callback. */
export const OIDC_TRANSACTION_TTL_SECONDS = 600;
const TRANSACTION_ID_BYTES = 32;
const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export interface BeginLoginResult {
  readonly authorizationUrl: URL;
  readonly transactionId: string;
}

export type CompleteLoginResult =
  | { readonly ok: true; readonly session: IssuedSession; readonly returnTo: string }
  | { readonly ok: false; readonly error: OidcLoginError };

export interface CompleteLoginInput {
  readonly transactionId: string | undefined;
  /** The configured redirect URI plus the query string received on the callback. */
  readonly callbackUrl: URL;
  readonly previousSessionToken: string | undefined;
  readonly correlationId: string;
}

/**
 * OIDC login use cases (ADR-0023). A provider identity is accepted only when an ACTIVE user
 * is already linked to its (issuer, subject): there is no linking by e-mail and no
 * just-in-time provisioning.
 */
@Injectable()
export class OidcLoginService {
  private readonly logger = new Logger(OidcLoginService.name);

  constructor(
    private readonly client: OidcClient,
    private readonly transactions: OidcTransactionStore,
    private readonly identities: IdentityRepository,
    private readonly sessions: SessionService,
    private readonly audit: AuditSink,
  ) {}

  async begin(returnTo: unknown): Promise<BeginLoginResult> {
    const { url, checks } = await this.client.createAuthorizationRequest();
    const transactionId = randomBytes(TRANSACTION_ID_BYTES).toString('base64url');
    await this.transactions.save(
      transactionId,
      { ...checks, returnTo: safeRedirectPath(returnTo) },
      OIDC_TRANSACTION_TTL_SECONDS,
    );
    return { authorizationUrl: url, transactionId };
  }

  async complete(input: CompleteLoginInput): Promise<CompleteLoginResult> {
    const { correlationId } = input;
    const transaction =
      input.transactionId && TRANSACTION_ID_PATTERN.test(input.transactionId)
        ? await this.transactions.take(input.transactionId)
        : null;
    if (!transaction) {
      // Expired, already used, or never started in this browser.
      return this.deny('oidc_expired', 'missing_transaction', correlationId);
    }

    let identity: VerifiedOidcIdentity;
    try {
      const { state, nonce, codeVerifier } = transaction;
      identity = await this.client.completeAuthorization(input.callbackUrl, {
        state,
        nonce,
        codeVerifier,
      });
    } catch (error) {
      const reason =
        error instanceof OidcProviderUnavailableError
          ? 'provider_unavailable'
          : 'validation_failed';
      this.logger.warn(
        { correlationId, reason, error: describe(error), cause: describe(causeOf(error)) },
        'OIDC callback rejected',
      );
      return this.deny('oidc_failed', reason, correlationId);
    }

    const user = await this.identities.findActiveUserByIdentity(identity.issuer, identity.subject);
    if (!user) {
      return this.deny('oidc_not_linked', 'identity_not_linked', correlationId, identity.issuer);
    }

    // Rotate: the session presented with the callback (if any) never survives a login.
    await this.sessions.revoke(input.previousSessionToken);
    const now = new Date();
    const session = await this.sessions.issue(user.id, now);
    await this.identities.touchLastLogin(user.id, now);
    await this.audit.record({
      action: 'auth.login',
      result: 'SUCCESS',
      resourceType: 'session',
      resourceId: session.record.sessionId,
      userId: user.id,
      correlationId,
      metadata: { method: 'oidc', issuer: identity.issuer },
    });
    return { ok: true, session, returnTo: transaction.returnTo };
  }

  private async deny(
    error: OidcLoginError,
    reason: string,
    correlationId: string,
    issuer?: string,
  ): Promise<CompleteLoginResult> {
    await this.audit.record({
      action: 'auth.login',
      result: 'DENIED',
      resourceType: 'session',
      correlationId,
      metadata: issuer ? { method: 'oidc', reason, issuer } : { method: 'oidc', reason },
    });
    return { ok: false, error };
  }
}

function causeOf(error: unknown): unknown {
  return error instanceof Error ? error.cause : undefined;
}

/** Name and message only: never log token responses or full error objects. */
function describe(error: unknown): string | undefined {
  return error instanceof Error ? `${error.name}: ${error.message}` : undefined;
}
