/**
 * Development seed — SYNTHETIC DATA ONLY.
 *
 * Creates the RBAC catalog (from @eah/contracts) plus two isolated demonstration
 * organizations so that project isolation can be exercised locally. No real people,
 * customers or patient data. Idempotent: safe to run repeatedly.
 *
 * Runs with Node.js native type stripping against the built package (`pnpm build` first).
 */
import { PERMISSION_CODES, SYSTEM_ROLES } from '@eah/contracts';
import { createPrismaClient } from '../dist/index.js';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required to run the seed');
}
if (process.env.NODE_ENV === 'production') {
  throw new Error('The development seed must never run in production');
}

const prisma = createPrismaClient({ connectionString: databaseUrl, maxConnections: 2 });

async function seedAuthorizationCatalog(): Promise<Map<string, string>> {
  for (const code of PERMISSION_CODES) {
    const category = code.split('.')[0] ?? 'general';
    await prisma.permission.upsert({
      where: { code },
      create: { code, category, description: code },
      update: { category },
    });
  }
  const permissions = await prisma.permission.findMany({ select: { id: true, code: true } });
  const permissionIdByCode = new Map(permissions.map((p) => [p.code, p.id]));

  const roleIdByCode = new Map<string, string>();
  for (const definition of SYSTEM_ROLES) {
    const existing = await prisma.role.findFirst({
      where: { organizationId: null, code: definition.code },
    });
    const role = existing
      ? await prisma.role.update({
          where: { id: existing.id },
          data: {
            name: definition.name,
            description: definition.description,
            scope: definition.scope,
          },
        })
      : await prisma.role.create({
          data: {
            code: definition.code,
            name: definition.name,
            description: definition.description,
            scope: definition.scope,
            isSystemRole: true,
          },
        });
    roleIdByCode.set(definition.code, role.id);

    // Synchronize role permissions with the catalog definition.
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: definition.permissions.map((code) => {
        const permissionId = permissionIdByCode.get(code);
        if (!permissionId) {
          throw new Error(`Unknown permission in catalog: ${code}`);
        }
        return { roleId: role.id, permissionId };
      }),
    });
  }
  return roleIdByCode;
}

interface SeedUser {
  readonly email: string;
  readonly name: string;
}

async function upsertUser(user: SeedUser) {
  return prisma.user.upsert({
    where: { email: user.email },
    create: { email: user.email, name: user.name },
    update: { name: user.name },
  });
}

async function upsertOrganization(slug: string, name: string, description: string) {
  return prisma.organization.upsert({
    where: { slug },
    create: { slug, name, description },
    update: { name, description },
  });
}

async function addOrganizationMember(
  organizationId: string,
  userId: string,
  roleIds: readonly string[],
) {
  const member = await prisma.organizationMember.upsert({
    where: { organizationId_userId: { organizationId, userId } },
    create: { organizationId, userId, joinedAt: new Date() },
    update: { status: 'ACTIVE' },
  });
  await prisma.organizationMemberRole.deleteMany({ where: { organizationMemberId: member.id } });
  if (roleIds.length > 0) {
    await prisma.organizationMemberRole.createMany({
      data: roleIds.map((roleId) => ({ organizationMemberId: member.id, roleId })),
    });
  }
  return member;
}

async function upsertProject(
  organizationId: string,
  slug: string,
  name: string,
  description: string,
  createdBy: string,
) {
  return prisma.project.upsert({
    where: { organizationId_slug: { organizationId, slug } },
    create: { organizationId, slug, name, description, defaultBranch: 'main', createdBy },
    update: { name, description },
  });
}

async function addProjectMember(
  organizationId: string,
  projectId: string,
  userId: string,
  roleIds: readonly string[],
) {
  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId, userId } },
    create: { organizationId, projectId, userId },
    update: { status: 'ACTIVE' },
  });
  await prisma.projectMemberRole.deleteMany({ where: { projectMemberId: member.id } });
  await prisma.projectMemberRole.createMany({
    data: roleIds.map((roleId) => ({ projectMemberId: member.id, roleId })),
  });
}

/**
 * Local Keycloak realm (infrastructure/keycloak/realm): fixed user ids are the OIDC subjects.
 * The realm user "unlinked" is intentionally NOT linked, to exercise denial (ADR-0023).
 */
const LOCAL_OIDC_ISSUER = 'http://localhost:8080/realms/engineering-ai-hub';
const LOCAL_OIDC_SUBJECTS = {
  admin: '8d3f2c10-6a1b-4f3e-9c2d-0e7a5b4c3d01',
  dev: '8d3f2c10-6a1b-4f3e-9c2d-0e7a5b4c3d02',
  outsider: '8d3f2c10-6a1b-4f3e-9c2d-0e7a5b4c3d03',
} as const;

async function linkIdentity(userId: string, issuer: string, subject: string) {
  await prisma.userIdentity.upsert({
    where: { issuer_subject: { issuer, subject } },
    create: { userId, provider: 'keycloak-local', issuer, subject },
    update: { userId },
  });
}

function requireRole(roleIdByCode: Map<string, string>, code: string): string {
  const id = roleIdByCode.get(code);
  if (!id) {
    throw new Error(`Role not seeded: ${code}`);
  }
  return id;
}

async function main(): Promise<void> {
  const roles = await seedAuthorizationCatalog();
  const orgAdmin = requireRole(roles, 'ORGANIZATION_ADMIN');
  const developer = requireRole(roles, 'DEVELOPER');
  const viewer = requireRole(roles, 'VIEWER');

  // Synthetic users — reserved example.com domain (RFC 2606).
  const admin = await upsertUser({ email: 'admin@demo.example.com', name: 'Ana Administradora' });
  const dev = await upsertUser({ email: 'dev@demo.example.com', name: 'Rodrigo Souza' });
  const outsider = await upsertUser({
    email: 'outsider@other.example.com',
    name: 'Olivia Externa',
  });

  const demoOrg = await upsertOrganization(
    'demo',
    'Organização Demonstração',
    'Organização sintética para desenvolvimento local',
  );
  const otherOrg = await upsertOrganization(
    'other-demo',
    'Outra Organização',
    'Organização sintética usada para validar isolamento',
  );

  await addOrganizationMember(demoOrg.id, admin.id, [orgAdmin]);
  await addOrganizationMember(demoOrg.id, dev.id, []);
  await addOrganizationMember(otherOrg.id, outsider.id, []);

  const sitesDiag = await upsertProject(
    demoOrg.id,
    'sites-diag',
    'Sites Diag',
    'Projeto de demonstração (dados sintéticos)',
    admin.id,
  );
  const portal = await upsertProject(
    demoOrg.id,
    'portal-interno',
    'Portal Interno',
    'Projeto de demonstração sem acesso do desenvolvedor',
    admin.id,
  );
  const isolated = await upsertProject(
    otherOrg.id,
    'isolated-project',
    'Projeto Isolado',
    'Projeto de outra organização (isolamento)',
    outsider.id,
  );

  await addProjectMember(demoOrg.id, sitesDiag.id, dev.id, [developer]);
  await addProjectMember(otherOrg.id, isolated.id, outsider.id, [viewer]);

  // Synthetic OIDC links for the local Keycloak realm only (never a corporate issuer).
  await linkIdentity(admin.id, LOCAL_OIDC_ISSUER, LOCAL_OIDC_SUBJECTS.admin);
  await linkIdentity(dev.id, LOCAL_OIDC_ISSUER, LOCAL_OIDC_SUBJECTS.dev);
  await linkIdentity(outsider.id, LOCAL_OIDC_ISSUER, LOCAL_OIDC_SUBJECTS.outsider);

  console.info(
    `Seed completed: ${PERMISSION_CODES.length} permissions, ${roles.size} roles, 3 users, 3 local OIDC identities, 2 organizations, 3 projects (portal: ${portal.slug}).`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
