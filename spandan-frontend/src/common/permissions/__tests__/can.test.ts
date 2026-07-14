import { describe, it, expect } from 'vitest';
import { can } from '../utils/can';

describe('can', () => {
  const studentUser = { role: 'STUDENT' as const };
  const teacherUser = { role: 'TEACHER' as const };
  const adminUser = { role: 'ADMIN' as const };

  it('returns false for null user', () => {
    expect(can(null, 'session:view')).toBe(false);
  });

  it('returns false for undefined user', () => {
    expect(can(undefined, 'session:view')).toBe(false);
  });

  it('returns true when student has session:participate', () => {
    expect(can(studentUser, 'session:participate')).toBe(true);
  });

  it('returns false when student lacks session:create', () => {
    expect(can(studentUser, 'session:create')).toBe(false);
  });

  it('returns true when teacher has session:create', () => {
    expect(can(teacherUser, 'session:create')).toBe(true);
  });

  it('returns true when teacher has analytics:export', () => {
    expect(can(teacherUser, 'analytics:export')).toBe(true);
  });

  it('returns false when teacher lacks question:approve', () => {
    expect(can(teacherUser, 'question:approve')).toBe(false);
  });

  it('returns true when admin has question:approve', () => {
    expect(can(adminUser, 'question:approve')).toBe(true);
  });

  it('returns true when admin has user:manage', () => {
    expect(can(adminUser, 'user:manage')).toBe(true);
  });

  it('returns true when admin has session:create (teacher permission)', () => {
    expect(can(adminUser, 'session:create')).toBe(true);
  });

  it('returns false for unknown permission string', () => {
    expect(can(studentUser, 'session:view' as any)).toBe(false);
  });
});
