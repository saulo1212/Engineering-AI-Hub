import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp, WEB_ORIGIN } from './support/create-test-app.js';
import { IDS } from './support/fixtures.js';

async function login(testApp: TestApp, email: string): Promise<string> {
  const response = await request(testApp.app.getHttpServer() as App)
    .post('/api/v1/auth/dev/login')
    .set('Origin', WEB_ORIGIN)
    .send({ email })
    .expect(204);
  const setCookie = response.headers['set-cookie'] as unknown as string[];
  const cookie = setCookie.find((value) => value.startsWith('eah_session='));
  if (!cookie) throw new Error('session cookie not set');
  return cookie.split(';')[0] ?? '';
}

describe('API (HTTP)', () => {
  let testApp: TestApp;
  let http: () => ReturnType<typeof request>;

  beforeEach(async () => {
    testApp = await createTestApp();
    http = () => request(testApp.app.getHttpServer() as App);
  });

  afterEach(async () => {
    await testApp.app.close();
  });

  describe('health', () => {
    it('GET /health/live responds without authentication', async () => {
      await http().get('/health/live').expect(200, { status: 'ok' });
    });

    it('GET /health/ready reports 503 when dependencies are down', async () => {
      const ok = await http().get('/health/ready').expect(200);
      expect(ok.body.checks.database.status).toBe('ok');
      testApp.setDependenciesHealthy(false);
      const down = await http().get('/health/ready').expect(503);
      expect(down.body.status).toBe('error');
    });
  });

  describe('cross-cutting concerns', () => {
    it('echoes a valid correlation ID and replaces an unsafe one', async () => {
      const kept = await http().get('/health/live').set('x-correlation-id', 'client-request-0001');
      expect(kept.headers['x-correlation-id']).toBe('client-request-0001');
      const replaced = await http().get('/health/live').set('x-correlation-id', '<bad>');
      expect(replaced.headers['x-correlation-id']).not.toBe('<bad>');
    });

    it('returns the error envelope without internal details for unknown routes', async () => {
      const response = await http().get('/api/v1/does-not-exist').expect(404);
      expect(response.body.error).toMatchObject({
        code: 'NOT_FOUND',
        message: 'Recurso não encontrado.',
      });
      expect(typeof response.body.error.correlationId).toBe('string');
    });

    it('sets security headers and hides the framework', async () => {
      const response = await http().get('/health/live');
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-powered-by']).toBeUndefined();
    });

    it('exposes public system information', async () => {
      const response = await http().get('/api/v1/system/info').expect(200);
      expect(response.body).toMatchObject({ demoMode: true, authMode: 'dev', environment: 'test' });
    });
  });

  describe('authentication', () => {
    it('rejects protected routes without a session', async () => {
      await http().get('/api/v1/me').expect(401);
      await http().get('/api/v1/projects').expect(401);
    });

    it('rejects state-changing requests from untrusted origins (CSRF)', async () => {
      await http()
        .post('/api/v1/auth/dev/login')
        .send({ email: 'dev@demo.example.com' })
        .expect(403);
      await http()
        .post('/api/v1/auth/dev/login')
        .set('Origin', 'https://evil.example.com')
        .send({ email: 'dev@demo.example.com' })
        .expect(403);
    });

    it('validates the login payload', async () => {
      const response = await http()
        .post('/api/v1/auth/dev/login')
        .set('Origin', WEB_ORIGIN)
        .send({ email: 'nope' })
        .expect(400);
      expect(response.body.error.code).toBe('VALIDATION_FAILED');
    });

    it('rejects unknown users and audits the attempt', async () => {
      await http()
        .post('/api/v1/auth/dev/login')
        .set('Origin', WEB_ORIGIN)
        .send({ email: 'ghost@example.com' })
        .expect(401);
      expect(testApp.audit.entries.at(-1)).toMatchObject({
        action: 'auth.login',
        result: 'DENIED',
      });
    });

    it('logs in with an HttpOnly cookie, exposes /me and logs out', async () => {
      const response = await http()
        .post('/api/v1/auth/dev/login')
        .set('Origin', WEB_ORIGIN)
        .send({ email: 'dev@demo.example.com' })
        .expect(204);
      const setCookie = (response.headers['set-cookie'] as unknown as string[])[0] ?? '';
      expect(setCookie).toMatch(/HttpOnly/i);
      expect(setCookie).toMatch(/SameSite=Lax/i);

      const cookie = setCookie.split(';')[0] ?? '';
      const me = await http().get('/api/v1/me').set('Cookie', cookie).expect(200);
      expect(me.body).toMatchObject({ id: IDS.userDev, email: 'dev@demo.example.com' });

      await http()
        .post('/api/v1/auth/logout')
        .set('Origin', WEB_ORIGIN)
        .set('Cookie', cookie)
        .expect(204);
      await http().get('/api/v1/me').set('Cookie', cookie).expect(401);
      expect(testApp.sessions.records.size).toBe(0);
    });

    it('lists synthetic users for the development login screen', async () => {
      const response = await http().get('/api/v1/auth/dev/users').expect(200);
      expect(response.body.items.length).toBeGreaterThan(0);
    });
  });

  describe('project isolation', () => {
    it('lists only accessible projects', async () => {
      const cookie = await login(testApp, 'dev@demo.example.com');
      const response = await http().get('/api/v1/projects').set('Cookie', cookie).expect(200);
      expect(response.body.items.map((p: { id: string }) => p.id)).toEqual([IDS.projectSitesDiag]);
    });

    it('returns 404 for projects of another organization or without membership', async () => {
      const cookie = await login(testApp, 'dev@demo.example.com');
      await http().get(`/api/v1/projects/${IDS.projectIsolated}`).set('Cookie', cookie).expect(404);
      await http().get(`/api/v1/projects/${IDS.projectPortal}`).set('Cookie', cookie).expect(404);
      await http().get('/api/v1/projects/not-a-uuid').set('Cookie', cookie).expect(404);
      await http()
        .get(`/api/v1/projects/${IDS.projectIsolated}/integrations`)
        .set('Cookie', cookie)
        .expect(404);
      await http()
        .get(`/api/v1/projects/${IDS.projectIsolated}/knowledge/summary`)
        .set('Cookie', cookie)
        .expect(404);
    });

    it('allows organization admins to read every project of their organization only', async () => {
      const cookie = await login(testApp, 'admin@demo.example.com');
      await http().get(`/api/v1/projects/${IDS.projectPortal}`).set('Cookie', cookie).expect(200);
      await http().get(`/api/v1/projects/${IDS.projectIsolated}`).set('Cookie', cookie).expect(404);
    });

    it('denies the demo chat to users without agent.execute on the project', async () => {
      const cookie = await login(testApp, 'outsider@other.example.com');
      await http()
        .post('/api/v1/demo/chat')
        .set('Origin', WEB_ORIGIN)
        .set('Cookie', cookie)
        .send({ projectId: IDS.projectIsolated, agentId: 'knowledge', message: 'Olá' })
        .expect(403);
    });
  });

  describe('demonstration data', () => {
    it('labels integrations as simulated, never connected', async () => {
      const cookie = await login(testApp, 'dev@demo.example.com');
      const response = await http()
        .get(`/api/v1/projects/${IDS.projectSitesDiag}/integrations`)
        .set('Cookie', cookie)
        .expect(200);
      expect(response.body.mode).toBe('demo');
      const statuses = response.body.items.map((item: { status: string }) => item.status);
      expect(statuses).not.toContain('CONNECTED');
      expect(statuses).toContain('SIMULATED');
      expect(response.body.items.map((item: { provider: string }) => item.provider)).toContain(
        'OPENOBSERVE',
      );
    });

    it('streams a scripted demo answer over SSE', async () => {
      const cookie = await login(testApp, 'dev@demo.example.com');
      const response = await http()
        .post('/api/v1/demo/chat')
        .set('Origin', WEB_ORIGIN)
        .set('Cookie', cookie)
        .send({
          projectId: IDS.projectSitesDiag,
          agentId: 'knowledge',
          message: 'Como funciona a busca?',
        })
        .expect(200);
      expect(response.headers['content-type']).toMatch(/text\/event-stream/);
      expect(response.text).toContain('event: message.started');
      expect(response.text).toContain('"mode":"demo"');
      expect(response.text).toContain('event: message.completed');
    });

    it('enqueues demo jobs and hides them from other users', async () => {
      const devCookie = await login(testApp, 'dev@demo.example.com');
      const created = await http()
        .post('/api/v1/jobs/demo')
        .set('Origin', WEB_ORIGIN)
        .set('Cookie', devCookie)
        .send({ message: 'ping' })
        .expect(202);
      const jobId: string = created.body.jobId;
      expect(testApp.jobs[0]?.data).toMatchObject({
        requestedByUserId: IDS.userDev,
        message: 'ping',
      });

      await http().get(`/api/v1/jobs/demo/${jobId}`).set('Cookie', devCookie).expect(200);
      const otherCookie = await login(testApp, 'admin@demo.example.com');
      await http().get(`/api/v1/jobs/demo/${jobId}`).set('Cookie', otherCookie).expect(404);
    });
  });
});

describe('API with demonstration mode disabled', () => {
  it('reports live, unconfigured data and disables demo features', async () => {
    const testApp = await createTestApp({ DEMO_MODE: 'false' });
    const http = () => request(testApp.app.getHttpServer() as App);
    try {
      const cookie = await login(testApp, 'dev@demo.example.com');
      const integrations = await http()
        .get(`/api/v1/projects/${IDS.projectSitesDiag}/integrations`)
        .set('Cookie', cookie)
        .expect(200);
      expect(integrations.body.mode).toBe('live');
      expect(
        integrations.body.items.every(
          (item: { status: string }) => item.status === 'NOT_CONFIGURED',
        ),
      ).toBe(true);

      const agents = await http().get('/api/v1/agents').set('Cookie', cookie).expect(200);
      expect(
        agents.body.items.every(
          (agent: { availability: string }) => agent.availability === 'PLANNED',
        ),
      ).toBe(true);

      await http()
        .post('/api/v1/demo/chat')
        .set('Origin', WEB_ORIGIN)
        .set('Cookie', cookie)
        .send({ projectId: IDS.projectSitesDiag, agentId: 'knowledge', message: 'Olá' })
        .expect(404);
    } finally {
      await testApp.app.close();
    }
  });
});
