import { describe, it, expect } from 'vitest';
import { searchItems, sortItems, filterItems, searchAndSort } from '../search';

interface TestItem {
  name: string;
  email: string;
  age: number;
}

const items: TestItem[] = [
  { name: 'Alice Johnson', email: 'alice@example.com', age: 30 },
  { name: 'Bob Smith', email: 'bob@test.com', age: 25 },
  { name: 'Charlie Brown', email: 'charlie@example.com', age: 35 },
];

describe('searchItems', () => {
  it('returns all items when query is empty', () => {
    expect(searchItems(items, '', ['name'])).toHaveLength(3);
  });

  it('filters by matching field', () => {
    const result = searchItems(items, 'alice', ['name']);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Alice Johnson');
  });

  it('searches across multiple fields', () => {
    const result = searchItems(items, 'example', ['name', 'email']);
    expect(result).toHaveLength(2);
  });

  it('is case-insensitive', () => {
    const result = searchItems(items, 'ALICE', ['name']);
    expect(result).toHaveLength(1);
  });

  it('handles no matches', () => {
    const result = searchItems(items, 'nonexistent', ['name']);
    expect(result).toHaveLength(0);
  });
});

describe('filterItems', () => {
  it('filters with a predicate', () => {
    const result = filterItems(items, (i) => i.age > 30);
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Charlie Brown');
  });

  it('returns empty for no matches', () => {
    const result = filterItems(items, () => false);
    expect(result).toHaveLength(0);
  });
});

describe('sortItems', () => {
  it('sorts ascending by default', () => {
    const result = sortItems(items, (i) => i.name);
    expect(result[0].name).toBe('Alice Johnson');
    expect(result[2].name).toBe('Charlie Brown');
  });

  it('sorts descending', () => {
    const result = sortItems(items, (i) => i.age, 'desc');
    expect(result[0].age).toBe(35);
    expect(result[2].age).toBe(25);
  });
});

describe('searchAndSort', () => {
  it('filters and sorts together', () => {
    const result = searchAndSort(items, 'e', ['name', 'email'], (i) => i.age, 'desc');
    const alice = result.find((i) => i.name === 'Alice Johnson');
    const charlie = result.find((i) => i.name === 'Charlie Brown');
    expect(alice).toBeDefined();
    expect(charlie).toBeDefined();
    expect(result[0].age).toBe(35);
  });
});
