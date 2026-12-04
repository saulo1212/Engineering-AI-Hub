import { type PermissionCode, type RoleCode, SYSTEM_ROLES } from '@eah/contracts';
import type { ActiveUser } from '../../src/auth/identity.repository.js';
import type { AccessSnapshot, ProjectRecord } from '../../src/authorization/access.repository.js';

export const IDS = {
  orgDemo: '0190a000-0000-7000-8000-000000000001',
  orgOther: '0190a000-0000-7000-8000-000000000002',
  userAdmin: '0190a000-0000-7000-8000-000000000011',
  userDev: '0190a000-0000-7000-8000-000000000012',
  userOutsider: '0190a000-0000-7000-8000-000000000013',
  projectSitesDiag: '0190a000-0000-7000-8000-000000000021',
  projectPortal: '0190a000-0000-7000-8000-000000000022',
  projectIsolated: '0190a000-0000-7000-8000-000000000023',
  unknown: '0190a000-0000-7000-8000-0000000000ff',
} as const;

export function permissionsOf(...roles: RoleCode[]): PermissionCode[] {
  const all = roles.flatMap(
    (code) => SYSTEM_ROLES.find((role) => role.code === code)?.permissions ?? [],
  );
  return [...new Set(all)];
}

export const USERS: readonly ActiveUser[] = [
  {
    id: IDS.userAdmin,
    name: 'Ana Administradora',
    email: 'admin@demo.example.com',
    avatarUrl: null,
  },
  { id: IDS.userDev, name: 'Rodrigo Souza', email: 'dev@demo.example.com', avatarUrl: null },
  {
    id: IDS.userOutsider,
    name: 'Olivia Externa',
    email: 'outsider@other.example.com',
    avatarUrl: null,
  },
];

export const PROJECTS: readonly ProjectRecord[] = [
  {
    id: IDS.projectSitesDiag,
    organizationId: IDS.orgDemo,
    name: 'Sites Diag',
    slug: 'sites-diag',
    description: null,
    status: 'ACTIVE',
    defaultBranch: 'main',
  },
  {
    id: IDS.projectPortal,
    organizationId: IDS.orgDemo,
    name: 'Portal Interno',
    slug: 'portal-interno',
    description: null,
    status: 'ACTIVE',
    defaultBranch: 'main',
  },
  {
    id: IDS.projectIsolated,
    organizationId: IDS.orgOther,
    name: 'Projeto Isolado',
    slug: 'isolated-project',
    description: null,
    status: 'ACTIVE',
    defaultBranch: 'main',
  },
];

const demoOrg = { organizationId: IDS.orgDemo, name: 'Organização Demonstração', slug: 'demo' };
const otherOrg = { organizationId: IDS.orgOther, name: 'Outra Organização', slug: 'other-demo' };

export const SNAPSHOTS: Readonly<Record<string, AccessSnapshot>> = {
  [IDS.userAdmin]: {
    userId: IDS.userAdmin,
    organizations: [
      {
        ...demoOrg,
        roles: ['ORGANIZATION_ADMIN'],
        permissions: permissionsOf('ORGANIZATION_ADMIN'),
      },
    ],
    projectMemberships: [],
  },
  [IDS.userDev]: {
    userId: IDS.userDev,
    organizations: [{ ...demoOrg, roles: [], permissions: [] }],
    projectMemberships: [
      {
        projectId: IDS.projectSitesDiag,
        organizationId: IDS.orgDemo,
        permissions: permissionsOf('DEVELOPER'),
      },
    ],
  },
  [IDS.userOutsider]: {
    userId: IDS.userOutsider,
    organizations: [{ ...otherOrg, roles: [], permissions: [] }],
    projectMemberships: [
      {
        projectId: IDS.projectIsolated,
        organizationId: IDS.orgOther,
        permissions: permissionsOf('VIEWER'),
      },
    ],
  },
};
