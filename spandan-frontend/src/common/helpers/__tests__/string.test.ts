import { describe, it, expect } from 'vitest';
import { slugify, truncate, capitalize, normalizeForSearch, stripHtml, initials, titleCase, camelCase, kebabCase, pascalCase } from '../string';

describe('string re-exports', () => {
  it('slugify', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('truncate', () => {
    expect(truncate('hello world', 5)).toBe('he...');
  });

  it('capitalize', () => {
    expect(capitalize('hello')).toBe('Hello');
  });

  it('normalizeForSearch', () => {
    expect(normalizeForSearch('Café')).toContain('cafe');
  });

  it('stripHtml', () => {
    expect(stripHtml('<p>Hello</p>')).toBe('Hello');
  });

  it('initials', () => {
    expect(initials('John Doe')).toBe('JD');
  });

  it('titleCase', () => {
    expect(titleCase('hello world')).toBe('Hello World');
  });

  it('camelCase', () => {
    expect(camelCase('hello world')).toBe('helloWorld');
  });

  it('kebabCase', () => {
    expect(kebabCase('helloWorld')).toBe('hello-world');
  });

  it('pascalCase', () => {
    expect(pascalCase('hello world')).toBe('HelloWorld');
  });
});
