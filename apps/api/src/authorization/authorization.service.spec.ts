import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryAccessRepository, RecordingAuditSink } from '../../test/support/fakes.js';
import { IDS, PROJECTS, SNAPSHOTS } from '../../test/support/fixtures.js';
import { AppError } from '../common/errors/app-error.js';
import { AuthorizationService, computeProjectPermissions } from './authorization.service.js';

function project(id: string) {
  const found = PROJECTS.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`fixture not found: ${id}`);
  return found;
}

function snapshot(userId: string) {
  const found = SNAPSHOTS[userId];
  if (!found) throw new Error(`fixture not found: ${userId}`);
  return found;
}

describe('computeProjectPermissions', () => {
  it('grants organization-scope permissions on every project of the organization', () => {
    const permissions = computeProjectPermissions(
      snapshot(IDS.userAdmin),
      project(IDS.projectPortal),
    );
    expect(permissions).toContain('project.manage');
  });

  it('grants project-scope permissions only on the member project', () => {
    expect(
      computeProjectPermissions(snapshot(IDS.userDev), project(IDS.projectSitesDiag)),
    ).toContain('agent.execute');
    expect(computeProjectPermissions(snapshot(IDS.userDev), project(IDS.projectPortal))).toEqual(
      [],
    );
  });

  it('never grants access across organizations', () => {
    expect(
      computeProjectPermissions(snapshot(IDS.userAdmin), project(IDS.projectIsolated)),
    ).toEqual([]);
  });

  it('ignores a project membership whose organization does not match the project', () => {
    const forged = {
      ...snapshot(IDS.userOutsider),
      projectMemberships: [
        {
          projectId: IDS.projectSitesDiag,
          organizationId: IDS.orgOther,
          permissions: ['project.read' as const],
        },
      ],
    };
    expect(computeProjectPermissions(forged, project(IDS.projectSitesDiag))).toEqual([]);
  });
});

describe('AuthorizationService', () => {
  let audit: RecordingAuditSink;
  let service: AuthorizationService;
  const context = (userId: string) => ({ userId, correlationId: 'test-correlation' });

  beforeEach(() => {
    audit = new RecordingAuditSink();
    service = new AuthorizationService(new InMemoryAccessRepository(), audit);
  });

  it('lists only projects the user can read', async () => {
    const projects = await service.listAccessibleProjects(IDS.userDev);
    expect(projects.map((p) => p.id)).toEqual([IDS.projectSitesDiag]);
  });

  it('lists every project of the organization for organization admins only', async () => {
    const projects = await service.listAccessibleProjects(IDS.userAdmin);
    expect(projects.map((p) => p.id).sort()).toEqual(
      [IDS.projectSitesDiag, IDS.projectPortal].sort(),
    );
  });

  it('reports invisible projects as not found and audits the denial without foreign references', async () => {
    await expect(
      service.authorizeProject(context(IDS.userDev), IDS.projectIsolated, 'project.read'),
    ).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(audit.entries).toHaveLength(1);
    expect(audit.entries[0]).toMatchObject({
      action: 'authorization.denied',
      result: 'DENIED',
      resourceId: IDS.projectIsolated,
    });
    expect(audit.entries[0]?.organizationId).toBeUndefined();
  });

  it('reports unknown projects as not found', async () => {
    await expect(
      service.authorizeProject(context(IDS.userAdmin), IDS.unknown, 'project.read'),
    ).rejects.toBeInstanceOf(AppError);
  });

  it('returns 403 when the project is visible but the permission is missing', async () => {
    await expect(
      service.authorizeProject(context(IDS.userOutsider), IDS.projectIsolated, 'agent.execute'),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('returns the project with effective permissions when authorized', async () => {
    const authorized = await service.authorizeProject(
      context(IDS.userDev),
      IDS.projectSitesDiag,
      'agent.execute',
    );
    expect(authorized.id).toBe(IDS.projectSitesDiag);
    expect(authorized.permissions).not.toContain('devops.logs.read');
  });
});
