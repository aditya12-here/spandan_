import { describe, it, expect } from 'vitest';
import { hasRole, hasAnyRole } from '../utils/hasRole';

describe('hasRole', () => {
  const student = { role: 'STUDENT' as const };
  const admin = { role: 'ADMIN' as const };

  it('returns false for null user', () => {
    expect(hasRole(null, 'STUDENT')).toBe(false);
  });

  it('returns true when role matches', () => {
    expect(hasRole(student, 'STUDENT')).toBe(true);
  });

  it('returns false when role does not match', () => {
    expect(hasRole(student, 'TEACHER')).toBe(false);
  });

  it('returns true for admin with ADMIN role', () => {
    expect(hasRole(admin, 'ADMIN')).toBe(true);
  });
});

describe('hasAnyRole', () => {
  const student = { role: 'STUDENT' as const };

  it('returns true when user role is in the list', () => {
    expect(hasAnyRole(student, ['STUDENT', 'TEACHER'])).toBe(true);
  });

  it('returns false when user role is not in the list', () => {
    expect(hasAnyRole(student, ['TEACHER', 'ADMIN'])).toBe(false);
  });

  it('returns false for null user', () => {
    expect(hasAnyRole(null, ['STUDENT'])).toBe(false);
  });

  it('returns true for single-element list', () => {
    expect(hasAnyRole(student, ['STUDENT'])).toBe(true);
  });
});
