import { describe, it, expect } from 'vitest';
import { ROLE_PERMISSIONS } from '../permissionMap';
import { ALL_PERMISSIONS } from '../registry';

describe('permissionMap', () => {
  it('has entries for all three roles', () => {
    expect(Object.keys(ROLE_PERMISSIONS)).toEqual(['STUDENT', 'TEACHER', 'ADMIN']);
  });

  it('every permission in the map exists in the registry', () => {
    const registeredIds = new Set(ALL_PERMISSIONS.map((p) => p.id));
    for (const permissions of Object.values(ROLE_PERMISSIONS)) {
      for (const perm of permissions) {
        expect(registeredIds.has(perm as any)).toBe(true);
      }
    }
  });

  it('STUDENT has limited permissions', () => {
    expect(ROLE_PERMISSIONS.STUDENT).not.toContain('session:create');
    expect(ROLE_PERMISSIONS.STUDENT).not.toContain('user:manage');
  });

  it('TEACHER has more permissions than STUDENT', () => {
    expect(ROLE_PERMISSIONS.TEACHER.length).toBeGreaterThan(ROLE_PERMISSIONS.STUDENT.length);
  });

  it('ADMIN has more permissions than TEACHER', () => {
    expect(ROLE_PERMISSIONS.ADMIN.length).toBeGreaterThan(ROLE_PERMISSIONS.TEACHER.length);
  });

  it('ADMIN has question:approve which TEACHER does not', () => {
    expect(ROLE_PERMISSIONS.ADMIN).toContain('question:approve');
    expect(ROLE_PERMISSIONS.TEACHER).not.toContain('question:approve');
  });

  it('ADMIN has user:manage which TEACHER does not', () => {
    expect(ROLE_PERMISSIONS.ADMIN).toContain('user:manage');
    expect(ROLE_PERMISSIONS.TEACHER).not.toContain('user:manage');
  });

  it('all roles have workspace:access', () => {
    expect(ROLE_PERMISSIONS.STUDENT).toContain('workspace:access');
    expect(ROLE_PERMISSIONS.TEACHER).toContain('workspace:access');
    expect(ROLE_PERMISSIONS.ADMIN).toContain('workspace:access');
  });
});
