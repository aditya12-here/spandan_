/**
 * Unit tests for the migration helpers.
 */

import { describe, it, expect } from 'vitest';
import { runMigration, makeMigration } from '../persistence/migration';

describe('persistence/migration', () => {
  describe('runMigration', () => {
    it('returns persisted when versions match', () => {
      const persisted = { a: 1 };
      const result = runMigration(persisted, 2, { a: 0 }, undefined, 2);
      expect(result).toEqual({ a: 1 });
    });

    it('returns defaults when no migrate function and versions differ', () => {
      const result = runMigration({ old: true }, 2, { fresh: true }, undefined, 1);
      expect(result).toEqual({ fresh: true });
    });

    it('uses migrate when provided and version differs', () => {
      const result = runMigration(
        { name: 'old' },
        2,
        { name: 'default' },
        (s) => ({ name: (s as { name: string }).name + '_upgraded' }),
        1,
      );
      expect(result).toEqual({ name: 'old_upgraded' });
    });

    it('returns defaults when migrate throws', () => {
      const result = runMigration(
        {},
        2,
        { ok: true },
        () => {
          throw new Error('boom');
        },
        1,
      );
      expect(result).toEqual({ ok: true });
    });

    it('treats missing version as DEFAULT_VERSION (1)', () => {
      const result = runMigration(
        { x: 1 },
        2,
        { x: 0 },
        (s) => ({ x: (s as { x: number }).x * 10 }),
      );
      expect(result).toEqual({ x: 10 });
    });
  });

  describe('makeMigration', () => {
    it('routes to the correct migrator by version', () => {
      const m = makeMigration({
        1: () => ({ v: 2 }),
        2: () => ({ v: 3 }),
      });
      expect(m({ v: 1 }, 1)).toEqual({ v: 2 });
      expect(m({ v: 2 }, 2)).toEqual({ v: 3 });
    });

    it('returns the persisted value if no migrator exists for the version', () => {
      const m = makeMigration({
        1: () => ({ v: 2 }),
      });
      expect(m({ v: 99 }, 99)).toEqual({ v: 99 });
    });
  });
});