import type { IntegrationConnection, PermissionCode, Project } from '@eah/contracts';

/** SYNTHETIC fixtures for integration UI tests; shapes mirror the API contracts. */
export const PROJECT_ID = '0190a000-0000-7000-8000-000000000021';
export const CONNECTION_ID = '0190a000-0000-7000-8000-0000000000c1';
export const API = `/api/v1/projects/${PROJECT_ID}/integrations/connections`;
export const CONNECTION_API = `${API}/${CONNECTION_ID}`;

const NOW = '2026-12-05T12:00:00.000Z';

export function project(permissions: readonly PermissionCode[]): Project {
  return {
    id: PROJECT_ID,
    organizationId: '0190a000-0000-7000-8000-000000000001',
    name: 'Sites Diag',
    slug: 'sites-diag',
    description: null,
    status: 'ACTIVE',
    defaultBranch: 'main',
    permissions: [...permissions],
  };
}

export const MANAGER_PERMISSIONS: readonly PermissionCode[] = [
  'project.read',
  'integration.read',
  'integration.configure',
  'integration.synchronize',
];

export const VIEWER_PERMISSIONS: readonly PermissionCode[] = ['project.read', 'integration.read'];

export function connection(overrides: Partial<IntegrationConnection> = {}): IntegrationConnection {
  return {
    id: CONNECTION_ID,
    provider: 'GITHUB',
    name: 'GitHub sandbox',
    description: null,
    baseUrl: null,
    authenticationType: 'API_TOKEN',
    status: 'CONNECTED',
    accessMode: 'READ_ONLY',
    enabled: true,
    lastHealthCheckAt: NOW,
    lastErrorCode: null,
    credential: {
      secretProvider: 'env',
      secretReference: 'EAH_SECRET_GITHUB_SANDBOX',
      createdAt: NOW,
      rotatedAt: null,
    },
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

export function discoveredRepository(externalId: string, fullName: string, selected: boolean) {
  return {
    externalId,
    fullName,
    description: null,
    url: `https://github.com/${fullName}`,
    defaultBranch: 'main',
    visibility: 'PRIVATE',
    primaryLanguage: 'TypeScript',
    archived: false,
    lastDiscoveredAt: NOW,
    repositoryId: selected ? '0190a000-0000-7000-8000-0000000000d1' : null,
  };
}

export const NOW_ISO = NOW;
