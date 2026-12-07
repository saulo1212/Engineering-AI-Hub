import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp, WEB_ORIGIN } from './support/create-test-app.js';
import { IDS } from './support/fixtures.js';

const ADMIN = 'admin@demo.example.com';
const DEVELOPER = 'dev@demo.example.com';
const OUTSIDER = 'outsider@other.example.com';

const connectionsBase = `/api/v1/projects/${IDS.projectSitesDiag}/integrations/connections`;

describe('Integration synchronization (HTTP)', () => {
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

  const post = (cookie: string, path: string, body: object = {}) =>
    http().post(path).set('Origin', WEB_ORIGIN).set('Cookie', cookie).send(body);
  const put = (cookie: string, path: string, body: object) =>
    http().put(path).set('Origin', WEB_ORIGIN).set('Cookie', cookie).send(body);
  const get = (cookie: string, path: string) => http().get(path).set('Cookie', cookie);

  async function createConnection(cookie: string): Promise<string> {
    const response = await post(cookie, connectionsBase, {
      provider: 'GITHUB',
      name: 'GitHub sandbox',
      credential: { secretProvider: 'env', secretReference: 'EAH_SECRET_GITHUB_SANDBOX' },
    }).expect(201);
    return response.body.id as string;
  }

  beforeEach(async () => {
    testApp = await createTestApp();
    http = () => request(testApp.app.getHttpServer() as App);
  });

  afterEach(async () => {
    await testApp.app.close();
  });

  it('queues a discovery run that carries only identifiers, and audits the request', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);

    const response = await post(admin, `${connectionsBase}/${id}/sync`, {
      type: 'DISCOVERY',
    }).expect(202);

    expect(response.body).toMatchObject({
      connectionId: id,
      type: 'DISCOVERY',
      status: 'PENDING',
      processedItems: 0,
      errorCode: null,
    });
    expect(testApp.syncQueue.jobs).toEqual([
      {
        syncRunId: response.body.id,
        organizationId: IDS.orgDemo,
        projectId: IDS.projectSitesDiag,
        integrationId: id,
        requestedByUserId: IDS.userAdmin,
        correlationId: expect.any(String),
      },
    ]);
    expect(JSON.stringify(testApp.syncQueue.jobs)).not.toContain('EAH_SECRET');
    expect(testApp.sync.audit).toEqual([
      expect.objectContaining({
        action: 'integration.sync.request',
        result: 'SUCCESS',
        resourceId: id,
        metadata: { provider: 'GITHUB', syncType: 'DISCOVERY' },
      }),
    ]);

    const runs = await get(admin, `${connectionsBase}/${id}/sync-runs`).expect(200);
    expect(runs.body.items).toEqual([expect.objectContaining({ id: response.body.id })]);
  });

  it('reports the last completed synchronization in the integration catalog', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    await post(admin, `${connectionsBase}/${id}/test`).expect(200);
    const started = await post(admin, `${connectionsBase}/${id}/sync`, {
      type: 'DISCOVERY',
    }).expect(202);
    const catalog = `/api/v1/projects/${IDS.projectSitesDiag}/integrations`;
    const github = async () =>
      (await get(admin, catalog).expect(200)).body.items.find(
        (item: { provider: string }) => item.provider === 'GITHUB',
      );
    expect(await github()).toMatchObject({ status: 'CONNECTED', lastSyncAt: null });

    const completedAt = new Date('2026-12-05T12:00:00.000Z');
    testApp.sync.complete(started.body.id, 'COMPLETED', completedAt);
    expect(await github()).toMatchObject({ lastSyncAt: completedAt.toISOString() });
  });

  it('allows one active run per connection and refuses unusable connections', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    await post(admin, `${connectionsBase}/${id}/sync`, { type: 'DISCOVERY' }).expect(202);
    await post(admin, `${connectionsBase}/${id}/sync`, { type: 'DISCOVERY' }).expect(409);

    const other = await createConnection(admin);
    // Incremental synchronization needs selected repositories.
    await post(admin, `${connectionsBase}/${other}/sync`, { type: 'INCREMENTAL' }).expect(409);
    await post(admin, `${connectionsBase}/${other}/disable`).expect(200);
    await post(admin, `${connectionsBase}/${other}/sync`, { type: 'DISCOVERY' }).expect(409);
    await post(admin, `${connectionsBase}/${other}/sync`, { type: 'FULL' }).expect(400);
    expect(testApp.syncQueue.jobs).toHaveLength(1);
  });

  it('closes the run and answers 503 when the queue is unavailable', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    testApp.syncQueue.failing = true;

    await post(admin, `${connectionsBase}/${id}/sync`, { type: 'DISCOVERY' }).expect(503);
    expect(testApp.sync.runs).toEqual([
      expect.objectContaining({ status: 'FAILED', errorSummary: 'enqueue_failed' }),
    ]);

    // The failed run does not block a new attempt.
    testApp.syncQueue.failing = false;
    await post(admin, `${connectionsBase}/${id}/sync`, { type: 'DISCOVERY' }).expect(202);
  });

  it('does not queue anything when the audit event cannot be stored (fail-closed)', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    testApp.sync.failAudit = true;

    await post(admin, `${connectionsBase}/${id}/sync`, { type: 'DISCOVERY' }).expect(500);
    expect(testApp.sync.runs).toEqual([]);
    expect(testApp.syncQueue.jobs).toEqual([]);
  });

  it('selects discovered repositories for the project and syncs them incrementally', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    testApp.sync.discover(id, ['eah-sandbox/api', 'eah-sandbox/web', 'eah-sandbox/docs']);

    const discovered = await get(admin, `${connectionsBase}/${id}/discovered-repositories`).expect(
      200,
    );
    expect(discovered.body.items).toHaveLength(3);
    expect(discovered.body.items[0]).toMatchObject({
      externalId: '1000',
      fullName: 'eah-sandbox/api',
      visibility: 'PRIVATE',
      repositoryId: null,
    });

    const selected = await put(admin, `${connectionsBase}/${id}/repositories`, {
      externalIds: ['1000', '1002'],
    }).expect(200);
    expect(selected.body.items.map((repo: { fullName: string }) => repo.fullName)).toEqual([
      'eah-sandbox/api',
      'eah-sandbox/docs',
    ]);
    expect(testApp.sync.audit.at(-1)).toMatchObject({
      action: 'integration.repositories.select',
      resourceId: id,
    });

    // Replacing the selection removes repositories that are no longer listed.
    const replaced = await put(admin, `${connectionsBase}/${id}/repositories`, {
      externalIds: ['1002'],
    }).expect(200);
    expect(replaced.body.items).toEqual([
      expect.objectContaining({ fullName: 'eah-sandbox/docs', branches: [] }),
    ]);
    const after = await get(admin, `${connectionsBase}/${id}/discovered-repositories`).expect(200);
    expect(
      after.body.items.filter((item: { repositoryId: string | null }) => item.repositoryId),
    ).toHaveLength(1);

    await post(admin, `${connectionsBase}/${id}/sync`, { type: 'INCREMENTAL' }).expect(202);
  });

  it('rejects repositories that were not discovered and invalid selections', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    testApp.sync.discover(id, ['eah-sandbox/api']);

    const unknown = await put(admin, `${connectionsBase}/${id}/repositories`, {
      externalIds: ['1000', '424242'],
    }).expect(400);
    expect(unknown.body.error.code).toBe('VALIDATION_FAILED');
    await put(admin, `${connectionsBase}/${id}/repositories`, {
      externalIds: ['1000', '1000'],
    }).expect(400);
    expect(testApp.sync.repositories).toEqual([]);
  });

  it('enforces permissions and project isolation', async () => {
    const admin = await login(ADMIN);
    const id = await createConnection(admin);
    testApp.sync.discover(id, ['eah-sandbox/api']);

    const developer = await login(DEVELOPER);
    await get(developer, `${connectionsBase}/${id}/sync-runs`).expect(200);
    await get(developer, `${connectionsBase}/${id}/repositories`).expect(200);
    await post(developer, `${connectionsBase}/${id}/sync`, { type: 'DISCOVERY' }).expect(403);
    await put(developer, `${connectionsBase}/${id}/repositories`, {
      externalIds: ['1000'],
    }).expect(403);

    // Same connection id through another project of the same organization: not visible.
    const portal = `/api/v1/projects/${IDS.projectPortal}/integrations/connections/${id}`;
    await post(admin, `${portal}/sync`, { type: 'DISCOVERY' }).expect(404);
    await get(admin, `${portal}/discovered-repositories`).expect(404);

    const outsider = await login(OUTSIDER);
    await get(outsider, `${connectionsBase}/${id}/sync-runs`).expect(404);
    await get(admin, `${connectionsBase}/not-a-uuid/sync-runs`).expect(404);
    expect(testApp.syncQueue.jobs).toEqual([]);
  });
});
