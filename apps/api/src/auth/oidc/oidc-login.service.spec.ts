import { DEFAULT_POST_LOGIN_PATH } from '@eah/contracts';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  FakeOidcClient,
  InMemoryIdentityRepository,
  InMemoryOidcTransactionStore,
  InMemorySessionStore,
  RecordingAuditSink,
} from '../../../test/support/fakes.js';
import { IDS } from '../../../test/support/fixtures.js';
import { loadAppConfig } from '../../config/app-config.js';
import { hashSessionToken, SessionService } from '../session.service.js';
import { OidcProviderUnavailableError, OidcValidationError } from './oidc-client.js';
import { OidcLoginService } from './oidc-login.service.js';

const CORRELATION_ID = 'corr-oidc-0001';
const CALLBACK_URL = new URL('http://localhost:3000/api/v1/auth/oidc/callback?code=abc&state=s');
const LINKED = { issuer: 'https://idp.test', subject: 'subject-dev' };

describe('OidcLoginService', () => {
  let client: FakeOidcClient;
  let transactions: InMemoryOidcTransactionStore;
  let identities: InMemoryIdentityRepository;
  let sessionStore: InMemorySessionStore;
  let sessions: SessionService;
  let audit: RecordingAuditSink;
  let service: OidcLoginService;

  beforeEach(() => {
    client = new FakeOidcClient();
    transactions = new InMemoryOidcTransactionStore();
    identities = new InMemoryIdentityRepository();
    identities.identities.set(`${LINKED.issuer}|${LINKED.subject}`, IDS.userDev);
    sessionStore = new InMemorySessionStore();
    const config = loadAppConfig({
      NODE_ENV: 'test',
      WEB_ORIGINS: 'http://localhost:3000',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      REDIS_URL: 'redis://localhost:6379',
    });
    sessions = new SessionService(sessionStore, config);
    audit = new RecordingAuditSink();
    service = new OidcLoginService(client, transactions, identities, sessions, audit);
  });

  async function completeWith(transactionId: string | undefined, previousSessionToken?: string) {
    return service.complete({
      transactionId,
      callbackUrl: CALLBACK_URL,
      previousSessionToken,
      correlationId: CORRELATION_ID,
    });
  }

  describe('begin', () => {
    it('stores the PKCE/state/nonce checks under an opaque transaction id', async () => {
      const { authorizationUrl, transactionId } = await service.begin('/projects/abc');
      expect(authorizationUrl.origin).toBe('https://idp.test');
      expect(transactionId).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(transactions.transactions.get(transactionId)).toEqual({
        state: 'state-1',
        nonce: 'nonce-1',
        codeVerifier: 'v'.repeat(43),
        returnTo: '/projects/abc',
      });
    });

    it('never stores an unsafe return path', async () => {
      const { transactionId } = await service.begin('//evil.example.com');
      expect(transactions.transactions.get(transactionId)?.returnTo).toBe(DEFAULT_POST_LOGIN_PATH);
    });
  });

  describe('complete', () => {
    it('issues a session for a linked identity and audits the login', async () => {
      const { transactionId } = await service.begin('/projects/abc');
      const result = await completeWith(transactionId);

      expect(result).toMatchObject({ ok: true, returnTo: '/projects/abc' });
      if (!result.ok) throw new Error('expected success');
      expect(result.session.record.userId).toBe(IDS.userDev);
      expect(sessionStore.records.has(hashSessionToken(result.session.token))).toBe(true);
      expect(client.completed[0]).toEqual({
        callbackUrl: CALLBACK_URL,
        checks: { state: 'state-1', nonce: 'nonce-1', codeVerifier: 'v'.repeat(43) },
      });
      expect(audit.entries).toEqual([
        expect.objectContaining({
          action: 'auth.login',
          result: 'SUCCESS',
          userId: IDS.userDev,
          correlationId: CORRELATION_ID,
          metadata: { method: 'oidc', issuer: LINKED.issuer },
        }),
      ]);
    });

    it('revokes the session presented with the callback (rotation)', async () => {
      const previous = await sessions.issue(IDS.userAdmin);
      const { transactionId } = await service.begin(undefined);
      await completeWith(transactionId, previous.token);
      expect(sessionStore.records.has(hashSessionToken(previous.token))).toBe(false);
    });

    it.each([
      ['missing', undefined],
      ['malformed', 'not-a-transaction-id'],
      ['unknown', 'A'.repeat(43)],
    ])('rejects a %s transaction as expired without calling the provider', async (_, id) => {
      expect(await completeWith(id)).toEqual({ ok: false, error: 'oidc_expired' });
      expect(client.completed).toHaveLength(0);
      expect(audit.entries[0]).toMatchObject({
        result: 'DENIED',
        metadata: { method: 'oidc', reason: 'missing_transaction' },
      });
    });

    it('consumes the transaction: the same callback cannot be replayed', async () => {
      const { transactionId } = await service.begin(undefined);
      expect((await completeWith(transactionId)).ok).toBe(true);
      expect(await completeWith(transactionId)).toEqual({ ok: false, error: 'oidc_expired' });
    });

    it.each([
      [new OidcValidationError('state mismatch'), 'validation_failed'],
      [new OidcProviderUnavailableError('discovery failed'), 'provider_unavailable'],
    ])('denies when the provider response is rejected (%s)', async (failure, reason) => {
      client.failure = failure;
      const { transactionId } = await service.begin(undefined);

      expect(await completeWith(transactionId)).toEqual({ ok: false, error: 'oidc_failed' });
      expect(sessionStore.records.size).toBe(0);
      expect(audit.entries[0]).toMatchObject({ result: 'DENIED', metadata: { reason } });
    });

    it('denies identities without a pre-provisioned link, even for known e-mails', async () => {
      client.identity = { issuer: LINKED.issuer, subject: 'someone-else' };
      const { transactionId } = await service.begin(undefined);

      expect(await completeWith(transactionId)).toEqual({ ok: false, error: 'oidc_not_linked' });
      expect(sessionStore.records.size).toBe(0);
      expect(audit.entries[0]).toMatchObject({
        result: 'DENIED',
        metadata: { method: 'oidc', reason: 'identity_not_linked', issuer: LINKED.issuer },
      });
      expect(audit.entries[0]?.userId).toBeUndefined();
    });

    it('does not accept the same subject from a different issuer', async () => {
      client.identity = { issuer: 'https://other-idp.test', subject: LINKED.subject };
      const { transactionId } = await service.begin(undefined);
      expect(await completeWith(transactionId)).toEqual({ ok: false, error: 'oidc_not_linked' });
    });
  });
});
