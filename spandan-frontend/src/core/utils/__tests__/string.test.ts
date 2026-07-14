import { describe, it, expect } from 'vitest';
import { slugify, truncate, capitalize, normalizeForSearch, stripHtml, initials, titleCase, camelCase, kebabCase, pascalCase } from '../string';

describe('slugify', () => {
  it('converts a string to a slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('removes special characters', () => {
    expect(slugify('Hello! World?')).toBe('hello-world');
  });
});

describe('truncate', () => {
  it('does not truncate short strings', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });

  it('truncates long strings with suffix', () => {
    expect(truncate('hello world this is long', 10)).toBe('hello w...');
  });
});

describe('capitalize', () => {
  it('capitalizes the first letter', () => {
    expect(capitalize('hello')).toBe('Hello');
  });
});

describe('normalizeForSearch', () => {
  it('normalizes accented characters', () => {
    expect(normalizeForSearch('Café')).toBe('cafe');
  });
});

describe('stripHtml', () => {
  it('removes HTML tags', () => {
    expect(stripHtml('<p>Hello</p>')).toBe('Hello');
  });
});

describe('initials', () => {
  it('extracts initials', () => {
    expect(initials('John Doe')).toBe('JD');
  });

  it('limits to max initials', () => {
    expect(initials('John Michael Doe', 2)).toBe('JM');
  });
});

describe('titleCase', () => {
  it('converts to title case', () => {
    expect(titleCase('the quick brown fox')).toBe('The Quick Brown Fox');
  });
});

describe('camelCase', () => {
  it('converts to camelCase', () => {
    expect(camelCase('hello world')).toBe('helloWorld');
  });
});

describe('kebabCase', () => {
  it('converts to kebab-case', () => {
    expect(kebabCase('helloWorld')).toBe('hello-world');
  });
});

describe('pascalCase', () => {
  it('converts to PascalCase', () => {
    expect(pascalCase('hello world')).toBe('HelloWorld');
  });
});
