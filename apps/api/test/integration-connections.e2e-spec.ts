import { ConnectorError } from '@eah/connectors';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp, WEB_ORIGIN } from './support/create-test-app.js';
import { IDS } from './support/fixtures.js';

const ADMIN = 'admin@demo.example.com';
const DEVELOPER = 'dev@demo.example.com';
const OUTSIDER = 'outsider@other.example.com';
const SECRET_NAME = 'EAH_SECRET_GITHUB_SANDBOX';

const base = (projectId: string = IDS.projectSitesDiag) =>
  `/api/v1/projects/${projectId}/integrations/connections`;

const validBody = {
  provider: 'GITHUB',
  name: 'GitHub sandbox',
  credential: { secretProvider: 'env', secretReference: SECRET_NAME },
};

describe('Integration connections (HTTP)', () => {
  let testApp: TestApp;
  let http: () => ReturnType<typeof request>;

  async function login(email: string): Promise<string> {
    const response = await http()
      .post('/api/v1/auth/dev/login')
      .set('Origin', WEB_ORIGIN)
      .send({ email })
      .expect(204);
    const setCookie = response.headers['set-cookie'] as unknown as string[];
    const cookie = setCookie.find((value) => value.startsWith('eah_session='));
    if (!cookie) throw new Error('session cookie not set');
    return cookie.split(';')[0] ?? '';
  }

  function createConnection(cookie: string, body: object = validBody) {
    return http().post(base()).set('Origin', WEB_ORIGIN).set('Cookie', cookie).send(body);
  }

  const post = (cookie: string, path: string) =>
    http().post(path).set('Origin', WEB_ORIGIN).set('Cookie', cookie);

  beforeEach(async () => {
    testApp = await createTestApp();
    http = () => request(testApp.app.getHttpServer() as App);
  });

  afterEach(async () => {
    await testApp.app.close();
  });

  it('creates a read-only connection that stores only the credential reference', async () => {
    const cookie = await login(ADMIN);
    const response = await createConnection(cookie).expect(201);

    expect(response.body).toMatchObject({
      provider: 'GITHUB',
      name: 'GitHub sandbox',
      baseUrl: null,
      status: 'DISCONNECTED',
      accessMode: 'READ_ONLY',
      enabled: true,
      credential: { secretProvider: 'env', secretReference: SECRET_NAME, rotatedAt: null },
    });
    expect(testApp.connections.audit).toEqual([
      expect.objectContaining({
        action: 'integration.connection.create',
        result: 'SUCCESS',
        resourceId: response.body.id,
        userId: IDS.userAdmin,
        projectId: IDS.projectSitesDiag,
      }),
    ]);

    const list = await http().get(base()).set('Cookie', cookie).expect(200);
    expect(list.body.items.map((item: { id: string }) => item.id)).toEqual([response.body.id]);
  });

  it('rejects secret values and references outside the EAH_SECRET_ prefix', async () => {
    const cookie = await login(ADMIN);
    for (const secretReference of ['DATABASE_URL', 'OIDC_CLIENT_SECRET', 'ghp_abc123', '']) {
      const response = await createConnection(cookie, {
        ...validBody,
        credential: { secretProvider: 'env', secretReference },
      }).expect(400);
      expect(JSON.stringify(response.body)).not.toContain('ghp_abc123');
    }
    await createConnection(cookie, { ...validBody, token: 'ghp_abc123' }).expect(201);
    expect(JSON.stringify([...testApp.connections.records.values()])).not.toContain('ghp_abc123');
  });

  it('refuses hosts outside the approved list and audits the denial', async () => {
    const cookie = await login(ADMIN);
    for (const baseUrl of [
      'http://api.github.com',
      'https://169.254.169.254/latest',
      'https://user:pass@api.github.com',
    ]) {
      await createConnection(cookie, { ...validBody, baseUrl }).expect(400);
    }
    const response = await createConnection(cookie, {
      ...validBody,
      baseUrl: 'https://github.evil.example/api/v3',
    }).expect(400);
    expect(response.body.error.issues).toEqual([
      { path: 'baseUrl', message: expect.stringContaining('aprovados') },
    ]);
    expect(testApp.audit.entries).toContainEqual(
      expect.objectContaining({ action: 'integration.connection.create', result: 'DENIED' }),
    );
    expect(testApp.connections.records.size).toBe(0);
  });

  it('lets developers read but not configure, and hides other projects', async () => {
    const admin = await login(ADMIN);
    const created = await createConnection(admin).expect(201);

    const developer = await login(DEVELOPER);
    await http().get(base()).set('Cookie', developer).expect(200);
    await createConnection(developer).expect(403);
    await post(developer, `${base()}/${created.body.id}/test`).expect(403);
    await post(developer, `${base()}/${created.body.id}/disable`).expect(403);

    const outsider = await login(OUTSIDER);
    await http().get(base()).set('Cookie', outsider).expect(404);
    // The connection is not visible through a different project of the same organization.
    await http()
      .get(`${base(IDS.projectPortal)}/${created.body.id}`)
      .set('Cookie', admin)
      .expect(404);
    await http().get(`${base()}/not-a-uuid`).set('Cookie', admin).expect(404);
  });

  it('tests the connection, recording success and failures as status', async () => {
    const cookie = await login(ADMIN);
    const { body: created } = await createConnection(cookie).expect(201);

    const success = await post(cookie, `${base()}/${created.id}/test`).expect(200);
    expect(success.body).toMatchObject({
      succeeded: true,
      accountLogin: 'eah-sandbox-bot',
      connection: { status: 'CONNECTED', lastErrorCode: null },
    });
    expect(testApp.connectors.targets).toEqual([
      {
        provider: 'GITHUB',
        baseUrl: null,
        credential: { secretProvider: 'env', secretReference: SECRET_NAME },
      },
    ]);

    testApp.connectors.outcome = new ConnectorError('authentication', 'Bad credentials');
    const failure = await post(cookie, `${base()}/${created.id}/test`).expect(200);
    expect(failure.body).toMatchObject({
      succeeded: false,
      accountLogin: null,
      connection: { status: 'ERROR', lastErrorCode: 'authentication' },
    });
    expect(JSON.stringify(failure.body)).not.toContain('Bad credentials');
    expect(testApp.connections.audit.at(-1)).toMatchObject({
      action: 'integration.connection.test',
      metadata: { succeeded: false, errorCode: 'authentication' },
    });

    const catalog = await http()
      .get(`/api/v1/projects/${IDS.projectSitesDiag}/integrations`)
      .set('Cookie', cookie)
      .expect(200);
    expect(
      catalog.body.items.find((item: { provider: string }) => item.provider === 'GITHUB'),
    ).toMatchObject({ status: 'ERROR', lastSyncAt: null });
  });

  it('disables and re-enables a connection; disabled connections cannot be tested', async () => {
    const cookie = await login(ADMIN);
    const { body: created } = await createConnection(cookie).expect(201);

    const disabled = await post(cookie, `${base()}/${created.id}/disable`).expect(200);
    expect(disabled.body).toMatchObject({ status: 'DISABLED', enabled: false });
    await post(cookie, `${base()}/${created.id}/disable`).expect(409);
    await post(cookie, `${base()}/${created.id}/test`).expect(409);
    expect(testApp.connectors.targets).toHaveLength(0);

    const enabled = await post(cookie, `${base()}/${created.id}/enable`).expect(200);
    expect(enabled.body).toMatchObject({ status: 'DISCONNECTED', enabled: true });
  });

  it('rotates and revokes the credential reference', async () => {
    const cookie = await login(ADMIN);
    const { body: created } = await createConnection(cookie).expect(201);
    await post(cookie, `${base()}/${created.id}/test`).expect(200);

    const rotated = await http()
      .put(`${base()}/${created.id}/credential`)
      .set('Origin', WEB_ORIGIN)
      .set('Cookie', cookie)
      .send({ credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_ROTATED' } })
      .expect(200);
    expect(rotated.body).toMatchObject({
      status: 'DISCONNECTED',
      credential: { secretReference: 'EAH_SECRET_GITHUB_ROTATED', rotatedAt: expect.any(String) },
    });

    const revoked = await http()
      .delete(`${base()}/${created.id}/credential`)
      .set('Origin', WEB_ORIGIN)
      .set('Cookie', cookie)
      .expect(200);
    expect(revoked.body).toMatchObject({ status: 'NOT_CONFIGURED', credential: null });
    await post(cookie, `${base()}/${created.id}/test`).expect(409);
    expect(testApp.connections.audit.map((entry) => entry.action)).toEqual([
      'integration.connection.create',
      'integration.connection.test',
      'integration.credential.rotate',
      'integration.credential.revoke',
    ]);
  });

  it('fails closed when the audit event cannot be stored', async () => {
    const cookie = await login(ADMIN);
    testApp.connections.failAudit = true;
    const response = await createConnection(cookie).expect(500);
    expect(response.body.error.code).toBe('INTERNAL_ERROR');
    expect(testApp.connections.records.size).toBe(0);
  });

  it('requires a trusted origin for state-changing requests', async () => {
    const cookie = await login(ADMIN);
    await http()
      .post(base())
      .set('Origin', 'https://evil.example')
      .set('Cookie', cookie)
      .send(validBody)
      .expect(403);
  });
});
