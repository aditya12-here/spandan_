import { describe, it, expect } from 'vitest';
import { sortBy, groupBy, chunk, uniqueBy, unique, flatten, partition, differenceBy, intersectionBy } from '../array';

describe('array re-exports', () => {
  const items = [
    { id: 1, cat: 'a' },
    { id: 2, cat: 'b' },
    { id: 3, cat: 'a' },
  ];

  it('sortBy', () => {
    const sorted = sortBy(items, (x) => x.id, 'desc');
    expect(sorted[0].id).toBe(3);
  });

  it('groupBy', () => {
    const grouped = groupBy(items, (x) => x.cat);
    expect(grouped['a']).toHaveLength(2);
  });

  it('chunk', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toHaveLength(3);
  });

  it('uniqueBy', () => {
    expect(uniqueBy(items, (x) => x.cat)).toHaveLength(2);
  });

  it('unique', () => {
    expect(unique([1, 2, 2, 3])).toEqual([1, 2, 3]);
  });

  it('flatten', () => {
    expect(flatten([[1], [2, 3]])).toEqual([1, 2, 3]);
  });

  it('partition', () => {
    const [evens, odds] = partition([1, 2, 3, 4], (n) => n % 2 === 0);
    expect(evens).toEqual([2, 4]);
    expect(odds).toEqual([1, 3]);
  });

  it('differenceBy', () => {
    const a = [{ id: 1 }, { id: 2 }];
    const b = [{ id: 2 }];
    expect(differenceBy(a, b, (x) => x.id)).toHaveLength(1);
  });

  it('intersectionBy', () => {
    const a = [{ id: 1 }, { id: 2 }];
    const b = [{ id: 2 }, { id: 3 }];
    expect(intersectionBy(a, b, (x) => x.id)).toHaveLength(1);
  });
});
