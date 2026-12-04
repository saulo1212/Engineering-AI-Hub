import { describe, expect, it } from 'vitest';
import { PERMISSION_CODES, ROLE_CODES, SYSTEM_ROLES } from './authorization.js';

describe('SYSTEM_ROLES', () => {
  it('defines every role code exactly once', () => {
    const codes = SYSTEM_ROLES.map((role) => role.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect([...codes].sort()).toEqual([...ROLE_CODES].sort());
  });

  it('references only known permissions without duplicates', () => {
    for (const role of SYSTEM_ROLES) {
      expect(new Set(role.permissions).size).toBe(role.permissions.length);
      for (const permission of role.permissions) {
        expect(PERMISSION_CODES).toContain(permission);
      }
    }
  });

  it('keeps the viewer role read-only', () => {
    const viewer = SYSTEM_ROLES.find((role) => role.code === 'VIEWER');
    expect(viewer?.permissions.every((permission) => permission.endsWith('.read'))).toBe(true);
  });

  it('does not grant devops data access to developers by default', () => {
    const developer = SYSTEM_ROLES.find((role) => role.code === 'DEVELOPER');
    expect(developer?.permissions.some((permission) => permission.startsWith('devops.'))).toBe(
      false,
    );
  });
});
