import { describe, it, expect } from 'vitest';
import type { Iso8601Date, Id, BrandedId, SpandanRole, RoleUnion, Timestamps, SoftDeletable, Auditable, AsyncState, LoadingState, ErrorState } from '../common';

describe('common types', () => {
  it('Iso8601Date is a string', () => {
    const date: Iso8601Date = '2024-01-01T00:00:00.000Z';
    expect(typeof date).toBe('string');
  });

  it('Id is a branded string', () => {
    const id: Id<'session'> = 'abc' as Id<'session'>;
    expect(typeof id).toBe('string');
  });

  it('BrandedId is an alias for Id', () => {
    const id: BrandedId<'user'> = 'xyz' as BrandedId<'user'>;
    expect(typeof id).toBe('string');
  });

  it('SpandanRole accepts valid roles', () => {
    const role: SpandanRole = 'student';
    expect(['student', 'teacher', 'admin']).toContain(role);
  });

  it('RoleUnion is equivalent to SpandanRole', () => {
    const role: RoleUnion = 'teacher';
    expect(typeof role).toBe('string');
  });

  it('Timestamps has createdAt and updatedAt', () => {
    const ts: Timestamps = { createdAt: '2024-01-01', updatedAt: '2024-01-02' };
    expect(ts.createdAt).toBeDefined();
    expect(ts.updatedAt).toBeDefined();
  });

  it('SoftDeletable has nullable deletedAt', () => {
    const soft: SoftDeletable = { deletedAt: null };
    expect(soft.deletedAt).toBeNull();
  });

  it('Auditable extends Timestamps with createdBy and updatedBy', () => {
    const aud: Auditable = {
      createdAt: '2024-01-01',
      updatedAt: '2024-01-02',
      createdBy: 'user1',
      updatedBy: 'user2',
    };
    expect(aud.createdBy).toBe('user1');
  });

  it('AsyncState is a union of states', () => {
    const state: AsyncState = 'loading';
    expect(['idle', 'loading', 'success', 'error']).toContain(state);
  });

  it('LoadingState has loading boolean', () => {
    const ls: LoadingState = { loading: true };
    expect(ls.loading).toBe(true);
  });

  it('ErrorState has error string or null', () => {
    const es: ErrorState = { error: 'something went wrong' };
    expect(es.error).toBeDefined();
  });
});
