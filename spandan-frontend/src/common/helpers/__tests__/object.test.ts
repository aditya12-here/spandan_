import { describe, it, expect } from 'vitest';
import { deepClone, shallowEqual, safeGet, safeGetPath, pick, omit, merge, mapValues, isEmpty } from '../object';

describe('object re-exports', () => {
  it('deepClone', () => {
    const obj = { a: { b: 1 } };
    const cloned = deepClone(obj);
    expect(cloned).toEqual(obj);
    expect(cloned).not.toBe(obj);
  });

  it('shallowEqual', () => {
    expect(shallowEqual({ a: 1 }, { a: 1 })).toBe(true);
    expect(shallowEqual({ a: 1 }, { a: 2 })).toBe(false);
  });

  it('safeGet', () => {
    expect(safeGet({ a: { b: 1 } }, 'a')).toEqual({ b: 1 });
  });

  it('safeGetPath', () => {
    expect(safeGetPath({ a: { b: 1 } }, 'a.b')).toBe(1);
  });

  it('pick', () => {
    expect(pick({ a: 1, b: 2, c: 3 }, ['a', 'c'])).toEqual({ a: 1, c: 3 });
  });

  it('omit', () => {
    expect(omit({ a: 1, b: 2, c: 3 }, ['b'])).toEqual({ a: 1, c: 3 });
  });

  it('merge', () => {
    expect(merge({ a: 1 }, { b: 2 })).toEqual({ a: 1, b: 2 });
  });

  it('mapValues', () => {
    const result = mapValues({ a: 1, b: 2 }, (v) => v * 2);
    expect(result).toEqual({ a: 2, b: 4 });
  });

  it('isEmpty', () => {
    expect(isEmpty({})).toBe(true);
    expect(isEmpty({ a: 1 })).toBe(false);
  });
});
