import { CORRELATION_ID_HEADER } from '@eah/contracts';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../../src/infrastructure/prisma/prisma.service.js';
import { SystemQueue } from '../../src/infrastructure/queue/system-queue.js';
import { WEB_ORIGIN } from '../support/create-test-app.js';
import { createIntegrationApp } from './support/integration-app.js';
import {
  integrationConfig,
  loadSeedIds,
  SEED_EMAILS,
  type SeedIds,
} from './support/integration-context.js';

/**
 * Boots the real AppModule with PostgreSQL, Redis and BullMQ (no fakes) and exercises
 * the critical flows: readiness, login, project isolation, auditing and job enqueueing.
 * No worker consumes the test Redis database, so enqueued jobs stay waiting and are removed.
 */
describe('API with real infrastructure (integration)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  let queue: SystemQueue;
  let ids: SeedIds;
  const http = () => request(app.getHttpServer() as App);
  // One session per user keeps the suite well below the login rate limit.
  const sessionCookies = new Map<string, string>();

  async function login(email: string): Promise<string> {
    const cached = sessionCookies.get(email);
    if (cached) return cached;
    const response = await http()
      .post('/api/v1/auth/dev/login')
      .set('Origin', WEB_ORIGIN)
      .send({ email })
      .expect(204);
    const setCookie = response.headers['set-cookie'] as unknown as string[];
    const cookie = setCookie.find((value) => value.startsWith('eah_session='));
    if (!cookie) throw new Error('session cookie not set');
    const value = cookie.split(';')[0] ?? '';
    sessionCookies.set(email, value);
    return value;
  }

  beforeAll(async () => {
    app = await createIntegrationApp(integrationConfig());
    prisma = app.get(PrismaService);
    queue = app.get(SystemQueue);
    ids = await loadSeedIds(prisma.client);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('reports PostgreSQL and Redis as ready', async () => {
    const response = await http().get('/health/ready').expect(200);
    expect(response.body).toMatchObject({
      status: 'ok',
      checks: { database: { status: 'ok' }, redis: { status: 'ok' } },
    });
  });

  it('creates a server-side session, audits the login and revokes it on logout', async () => {
    const correlationId = `it-login-${Date.now()}`;
    const response = await http()
      .post('/api/v1/auth/dev/login')
      .set('Origin', WEB_ORIGIN)
      .set(CORRELATION_ID_HEADER, correlationId)
      .send({ email: SEED_EMAILS.dev })
      .expect(204);
    const cookie = (response.headers['set-cookie'] as unknown as string[])[0]?.split(';')[0] ?? '';

    const me = await http().get('/api/v1/me').set('Cookie', cookie).expect(200);
    expect(JSON.stringify(me.body)).toContain(ids.userDev);

    const audit = await prisma.client.auditEvent.findMany({ where: { correlationId } });
    expect(audit).toEqual([
      expect.objectContaining({ action: 'auth.login', result: 'SUCCESS', userId: ids.userDev }),
    ]);

    await http().post('/api/v1/auth/logout').set('Origin', WEB_ORIGIN).set('Cookie', cookie);
    await http().get('/api/v1/me').set('Cookie', cookie).expect(401);
  });

  it('rejects unknown users and audits the denial', async () => {
    const correlationId = `it-denied-${Date.now()}`;
    await http()
      .post('/api/v1/auth/dev/login')
      .set('Origin', WEB_ORIGIN)
      .set(CORRELATION_ID_HEADER, correlationId)
      .send({ email: 'nobody@test.example.com' })
      .expect(401);
    const audit = await prisma.client.auditEvent.findMany({ where: { correlationId } });
    expect(audit).toEqual([
      expect.objectContaining({ action: 'auth.login', result: 'DENIED', userId: null }),
    ]);
  });

  it('lists only the projects each user can access', async () => {
    const visible = async (email: string) => {
      const cookie = await login(email);
      const response = await http().get('/api/v1/projects').set('Cookie', cookie).expect(200);
      return (response.body.items as { id: string }[]).map((project) => project.id).sort();
    };

    expect(await visible(SEED_EMAILS.admin)).toEqual(
      [ids.projectSitesDiag, ids.projectPortal].sort(),
    );
    expect(await visible(SEED_EMAILS.dev)).toEqual([ids.projectSitesDiag]);
    expect(await visible(SEED_EMAILS.outsider)).toEqual([ids.projectIsolated]);
  });

  it('hides projects of other organizations and audits the attempt without foreign references', async () => {
    const cookie = await login(SEED_EMAILS.outsider);
    const correlationId = `it-isolation-${Date.now()}`;

    await http()
      .get(`/api/v1/projects/${ids.projectPortal}`)
      .set('Cookie', cookie)
      .set(CORRELATION_ID_HEADER, correlationId)
      .expect(404);
    await http()
      .get(`/api/v1/projects/${ids.projectPortal}/integrations`)
      .set('Cookie', cookie)
      .expect(404);

    const audit = await prisma.client.auditEvent.findMany({ where: { correlationId } });
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ action: 'authorization.denied', result: 'DENIED' });
    expect(audit[0]?.organizationId).not.toBe(ids.orgDemo);
  });

  it('enqueues the demonstration job in Redis and enforces job ownership', async () => {
    const devCookie = await login(SEED_EMAILS.dev);
    const adminCookie = await login(SEED_EMAILS.admin);

    const created = await http()
      .post('/api/v1/jobs/demo')
      .set('Origin', WEB_ORIGIN)
      .set('Cookie', devCookie)
      .send({ message: 'integration test' })
      .expect(202);
    const jobId = created.body.jobId as string;

    try {
      const job = await queue.queue.getJob(jobId);
      expect(job?.data).toMatchObject({
        requestedByUserId: ids.userDev,
        message: 'integration test',
      });

      const status = await http()
        .get(`/api/v1/jobs/demo/${jobId}`)
        .set('Cookie', devCookie)
        .expect(200);
      expect(status.body).toMatchObject({ jobId, state: 'waiting' });

      await http().get(`/api/v1/jobs/demo/${jobId}`).set('Cookie', adminCookie).expect(404);
    } finally {
      await (await queue.queue.getJob(jobId))?.remove();
    }
  });

  it('rejects state-changing requests without a trusted Origin', async () => {
    const cookie = await login(SEED_EMAILS.dev);
    await http()
      .post('/api/v1/jobs/demo')
      .set('Cookie', cookie)
      .send({ message: 'no origin' })
      .expect(403);
  });
});
