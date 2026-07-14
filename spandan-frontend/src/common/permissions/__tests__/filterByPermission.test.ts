import { describe, it, expect } from 'vitest';
import { filterByRole, filterByPermission, filterByRoleAndPermission } from '../utils/filterByPermission';

describe('filterByRole', () => {
  const items = [
    { id: 'a', label: 'Admin only', roles: ['ADMIN' as const] },
    { id: 'b', label: 'Teacher only', roles: ['TEACHER' as const] },
    { id: 'c', label: 'Everyone', roles: ['STUDENT' as const, 'TEACHER' as const, 'ADMIN' as const] },
    { id: 'd', label: 'No roles' },
  ];

  it('returns only items with matching role or no role restriction', () => {
    const user = { role: 'TEACHER' as const };
    const result = filterByRole(items, user);
    expect(result.map((i) => i.id)).toEqual(['b', 'c', 'd']);
  });

  it('returns items with no role restriction for null user', () => {
    const result = filterByRole(items, null);
    expect(result.map((i) => i.id)).toEqual(['d']);
  });

  it('returns admin items for admin user', () => {
    const user = { role: 'ADMIN' as const };
    const result = filterByRole(items, user);
    expect(result.map((i) => i.id)).toEqual(['a', 'c', 'd']);
  });
});

describe('filterByPermission', () => {
  const items = [
    { id: 'a', label: 'Export', permissions: ['analytics:export' as const] },
    { id: 'b', label: 'Create session', permissions: ['session:create' as const] },
    { id: 'c', label: 'No permission' },
  ];

  it('filters items by user permissions', () => {
    const user = { role: 'TEACHER' as const };
    const result = filterByPermission(items, user);
    expect(result.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('shows only unrestricted items for student without analytics:export', () => {
    const user = { role: 'STUDENT' as const };
    const result = filterByPermission(items, user);
    expect(result.map((i) => i.id)).toEqual(['c']);
  });

  it('returns unrestricted items for null user', () => {
    const result = filterByPermission(items, null);
    expect(result.map((i) => i.id)).toEqual(['c']);
  });
});

describe('filterByRoleAndPermission', () => {
  const items = [
    { id: 'a', label: 'Admin export', roles: ['ADMIN' as const], permissions: ['analytics:export' as const] },
    { id: 'b', label: 'Teacher export', roles: ['TEACHER' as const], permissions: ['analytics:export' as const] },
    { id: 'c', label: 'Everyone' },
  ];

  it('combines role and permission filtering', () => {
    const user = { role: 'TEACHER' as const };
    const result = filterByRoleAndPermission(items, user);
    expect(result.map((i) => i.id)).toEqual(['b', 'c']);
  });

  it('filters out admin-only items for teacher', () => {
    const user = { role: 'STUDENT' as const };
    const result = filterByRoleAndPermission(items, user);
    expect(result.map((i) => i.id)).toEqual(['c']);
  });
});
