import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@eah/database';
import { type AppConfig, loadAppConfig } from '../../../src/config/app-config.js';
import { WEB_ORIGIN } from '../../support/create-test-app.js';
import { resolveIntegrationEnv } from './integration-env.js';

export function integrationConfig(overrides: Record<string, string | undefined> = {}): AppConfig {
  const env = resolveIntegrationEnv();
  return loadAppConfig({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    WEB_ORIGINS: WEB_ORIGIN,
    DATABASE_URL: env.databaseUrl,
    REDIS_URL: env.redisUrl,
    AUTH_MODE: 'dev',
    DEMO_MODE: 'true',
    ...overrides,
  });
}

/** Unique per call, so tests never collide with each other or with previous runs. */
export function uniqueSuffix(): string {
  return randomUUID().slice(0, 8);
}

export const SEED_EMAILS = {
  admin: 'admin@demo.example.com',
  dev: 'dev@demo.example.com',
  outsider: 'outsider@other.example.com',
} as const;

export interface SeedIds {
  readonly orgDemo: string;
  readonly orgOther: string;
  readonly userAdmin: string;
  readonly userDev: string;
  readonly userOutsider: string;
  readonly projectSitesDiag: string;
  readonly projectPortal: string;
  readonly projectIsolated: string;
}

/** Looks up the synthetic seed entities by their natural keys (ids are generated). */
export async function loadSeedIds(prisma: PrismaClient): Promise<SeedIds> {
  const [orgDemo, orgOther, admin, dev, outsider] = await Promise.all([
    prisma.organization.findUniqueOrThrow({ where: { slug: 'demo' } }),
    prisma.organization.findUniqueOrThrow({ where: { slug: 'other-demo' } }),
    prisma.user.findUniqueOrThrow({ where: { email: SEED_EMAILS.admin } }),
    prisma.user.findUniqueOrThrow({ where: { email: SEED_EMAILS.dev } }),
    prisma.user.findUniqueOrThrow({ where: { email: SEED_EMAILS.outsider } }),
  ]);
  const project = (organizationId: string, slug: string) =>
    prisma.project.findUniqueOrThrow({
      where: { organizationId_slug: { organizationId, slug } },
    });
  const [sitesDiag, portal, isolated] = await Promise.all([
    project(orgDemo.id, 'sites-diag'),
    project(orgDemo.id, 'portal-interno'),
    project(orgOther.id, 'isolated-project'),
  ]);
  return {
    orgDemo: orgDemo.id,
    orgOther: orgOther.id,
    userAdmin: admin.id,
    userDev: dev.id,
    userOutsider: outsider.id,
    projectSitesDiag: sitesDiag.id,
    projectPortal: portal.id,
    projectIsolated: isolated.id,
  };
}
