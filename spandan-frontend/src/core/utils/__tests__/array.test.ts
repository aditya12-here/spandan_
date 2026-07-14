import { describe, it, expect } from 'vitest';
import { sortBy, groupBy, chunk, uniqueBy, unique, flatten, partition, differenceBy, intersectionBy, zip } from '../array';

describe('sortBy', () => {
  it('sorts items by key', () => {
    const items = [{ n: 3 }, { n: 1 }, { n: 2 }];
    const sorted = sortBy(items, (x) => x.n);
    expect(sorted.map((x) => x.n)).toEqual([1, 2, 3]);
  });
});

describe('groupBy', () => {
  it('groups items by key', () => {
    const items = [1, 2, 3, 4];
    const grouped = groupBy(items, (x) => (x % 2 === 0 ? 'even' : 'odd'));
    expect(grouped.even).toEqual([2, 4]);
    expect(grouped.odd).toEqual([1, 3]);
  });
});

describe('chunk', () => {
  it('chunks an array', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
});

describe('uniqueBy', () => {
  it('deduplicates by key', () => {
    const items = [{ id: 1 }, { id: 2 }, { id: 1 }];
    expect(uniqueBy(items, (x) => x.id)).toHaveLength(2);
  });
});

describe('unique', () => {
  it('returns unique primitives', () => {
    expect(unique([1, 2, 2, 3])).toEqual([1, 2, 3]);
  });
});

describe('flatten', () => {
  it('flattens nested arrays', () => {
    expect(flatten([[1, 2], [3], [4, 5]])).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('partition', () => {
  it('partitions by predicate', () => {
    const [pass, fail] = partition([1, 2, 3, 4], (x) => x > 2);
    expect(pass).toEqual([3, 4]);
    expect(fail).toEqual([1, 2]);
  });
});

describe('differenceBy', () => {
  it('finds difference by key', () => {
    const a = [{ id: 1 }, { id: 2 }];
    const b = [{ id: 2 }];
    expect(differenceBy(a, b, (x) => x.id)).toHaveLength(1);
  });
});

describe('intersectionBy', () => {
  it('finds intersection by key', () => {
    const a = [{ id: 1 }, { id: 2 }];
    const b = [{ id: 2 }];
    expect(intersectionBy(a, b, (x) => x.id)).toHaveLength(1);
  });
});

describe('zip', () => {
  it('zips two arrays', () => {
    expect(zip(['a', 'b'], [1, 2])).toEqual([['a', 1], ['b', 2]]);
  });
});
