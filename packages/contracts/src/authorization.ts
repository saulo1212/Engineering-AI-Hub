import { z } from 'zod';

export const PERMISSION_CODES = [
  'organization.read',
  'organization.manage',
  'project.read',
  'project.manage',
  'repository.read',
  'repository.index',
  'knowledge.read',
  'knowledge.manage',
  'integration.read',
  'integration.configure',
  'integration.synchronize',
  'agent.execute',
  'agent.configure',
  'conversation.read',
  'conversation.create',
  'conversation.delete',
  'devops.logs.read',
  'devops.metrics.read',
  'devops.traces.read',
  'devops.kubernetes.read',
  'planning.export',
  'planning.publish',
  'approval.request',
  'approval.review',
  'audit.read',
  'usage.read',
  'usage.manage',
] as const;

export const permissionCodeSchema = z.enum(PERMISSION_CODES);
export type PermissionCode = z.infer<typeof permissionCodeSchema>;

export const ROLE_CODES = [
  'ORGANIZATION_ADMIN',
  'PROJECT_ADMIN',
  'TECH_LEAD',
  'DEVELOPER',
  'DEVOPS_ENGINEER',
  'SECURITY_AUDITOR',
  'VIEWER',
] as const;

export const roleCodeSchema = z.enum(ROLE_CODES);
export type RoleCode = z.infer<typeof roleCodeSchema>;

export type RoleScope = 'ORGANIZATION' | 'PROJECT';

export interface SystemRoleDefinition {
  readonly code: RoleCode;
  readonly name: string;
  readonly description: string;
  readonly scope: RoleScope;
  readonly permissions: readonly PermissionCode[];
}

const PROJECT_CONSUMER_PERMISSIONS = [
  'project.read',
  'repository.read',
  'knowledge.read',
  'integration.read',
  'agent.execute',
  'conversation.read',
  'conversation.create',
] as const satisfies readonly PermissionCode[];

/**
 * Default system roles (docs/SECURITY.md §7). Seeded into the database; the
 * backend always computes effective permissions from persisted assignments.
 */
export const SYSTEM_ROLES: readonly SystemRoleDefinition[] = [
  {
    code: 'ORGANIZATION_ADMIN',
    name: 'Organization Admin',
    description: 'Administração organizacional',
    scope: 'ORGANIZATION',
    permissions: PERMISSION_CODES,
  },
  {
    code: 'SECURITY_AUDITOR',
    name: 'Security Auditor',
    description: 'Consulta de auditorias autorizadas',
    scope: 'ORGANIZATION',
    permissions: ['organization.read', 'audit.read', 'usage.read'],
  },
  {
    code: 'PROJECT_ADMIN',
    name: 'Project Admin',
    description: 'Administração de projetos autorizados',
    scope: 'PROJECT',
    permissions: [
      ...PROJECT_CONSUMER_PERMISSIONS,
      'project.manage',
      'repository.index',
      'knowledge.manage',
      'integration.configure',
      'integration.synchronize',
      'agent.configure',
      'conversation.delete',
      'planning.export',
      'approval.request',
      'approval.review',
      'usage.read',
    ],
  },
  {
    code: 'TECH_LEAD',
    name: 'Tech Lead',
    description: 'Planejamento e revisão técnica',
    scope: 'PROJECT',
    permissions: [
      ...PROJECT_CONSUMER_PERMISSIONS,
      'planning.export',
      'approval.request',
      'approval.review',
    ],
  },
  {
    code: 'DEVELOPER',
    name: 'Developer',
    description: 'Utilização dos agentes autorizados',
    scope: 'PROJECT',
    permissions: [...PROJECT_CONSUMER_PERMISSIONS, 'planning.export', 'approval.request'],
  },
  {
    code: 'DEVOPS_ENGINEER',
    name: 'DevOps Engineer',
    description: 'Consultas operacionais autorizadas',
    scope: 'PROJECT',
    permissions: [
      ...PROJECT_CONSUMER_PERMISSIONS,
      'devops.logs.read',
      'devops.metrics.read',
      'devops.traces.read',
      'devops.kubernetes.read',
      'approval.request',
    ],
  },
  {
    code: 'VIEWER',
    name: 'Viewer',
    description: 'Acesso restrito de leitura',
    scope: 'PROJECT',
    permissions: ['project.read', 'repository.read', 'knowledge.read', 'conversation.read'],
  },
];
