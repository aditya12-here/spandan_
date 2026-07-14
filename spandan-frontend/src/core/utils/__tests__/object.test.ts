import { describe, it, expect } from 'vitest';
import { deepClone, shallowEqual, safeGet, pick, omit, merge, mergeDeep, isEmpty, keys, entries } from '../object';

describe('deepClone', () => {
  it('deep clones an object', () => {
    const obj = { a: 1, b: { c: 2 } };
    const clone = deepClone(obj);
    expect(clone).toEqual(obj);
    expect(clone).not.toBe(obj);
  });
});

describe('shallowEqual', () => {
  it('returns true for equal objects', () => {
    expect(shallowEqual({ a: 1 }, { a: 1 })).toBe(true);
  });

  it('returns false for different objects', () => {
    expect(shallowEqual({ a: 1 }, { a: 2 })).toBe(false);
  });
});

describe('safeGet', () => {
  it('gets a value from an object', () => {
    expect(safeGet({ a: 1 }, 'a')).toBe(1);
  });

  it('returns fallback for missing key', () => {
    expect(safeGet({} as Record<string, unknown>, 'a', 0)).toBe(0);
  });
});

describe('pick', () => {
  it('picks keys from an object', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(pick(obj, ['a', 'c'])).toEqual({ a: 1, c: 3 });
  });
});

describe('omit', () => {
  it('omits keys from an object', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(omit(obj, ['b'])).toEqual({ a: 1, c: 3 });
  });
});

describe('merge', () => {
  it('merges two objects', () => {
    expect(merge({ a: 1 }, { b: 2 })).toEqual({ a: 1, b: 2 });
  });
});

describe('mergeDeep', () => {
  it('deep merges', () => {
    const result = mergeDeep(
      { a: { b: 1 } } as Record<string, unknown>,
      { a: { c: 2 } } as Record<string, unknown>,
    );
    expect(result).toEqual({ a: { b: 1, c: 2 } });
  });
});

describe('isEmpty', () => {
  it('returns true for empty object', () => {
    expect(isEmpty({})).toBe(true);
  });

  it('returns false for non-empty object', () => {
    expect(isEmpty({ a: 1 })).toBe(false);
  });

  it('returns true for null', () => {
    expect(isEmpty(null)).toBe(true);
  });
});

describe('keys', () => {
  it('returns typed keys', () => {
    expect(keys({ a: 1, b: 2 })).toEqual(['a', 'b']);
  });
});

describe('entries', () => {
  it('returns typed entries', () => {
    expect(entries({ a: 1 })).toEqual([['a', 1]]);
  });
});
