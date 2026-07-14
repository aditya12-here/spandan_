import { describe, it, expect } from 'vitest';
import { parseSearchParams, buildSearchString, joinPath, ensureLeadingSlash, stripTrailingSlash, normalizePath, pathSegments, matchPath } from '../url';

describe('parseSearchParams', () => {
  it('parses query string', () => {
    expect(parseSearchParams('?a=1&b=2')).toEqual({ a: '1', b: '2' });
  });
});

describe('buildSearchString', () => {
  it('builds query string from params', () => {
    expect(buildSearchString({ a: '1', b: '2' })).toBe('?a=1&b=2');
  });

  it('omits null and undefined', () => {
    expect(buildSearchString({ a: '1', b: null, c: undefined })).toBe('?a=1');
  });
});

describe('joinPath', () => {
  it('joins path segments', () => {
    expect(joinPath('a', 'b', 'c')).toBe('a/b/c');
  });

  it('handles leading/trailing slashes', () => {
    expect(joinPath('/a/', '/b/')).toBe('a/b');
  });
});

describe('ensureLeadingSlash', () => {
  it('adds leading slash when missing', () => {
    expect(ensureLeadingSlash('path')).toBe('/path');
  });

  it('does not add when already present', () => {
    expect(ensureLeadingSlash('/path')).toBe('/path');
  });
});

describe('stripTrailingSlash', () => {
  it('strips trailing slash', () => {
    expect(stripTrailingSlash('path/')).toBe('path');
  });
});

describe('normalizePath', () => {
  it('normalizes a path', () => {
    expect(normalizePath('//a//b/')).toBe('/a/b');
  });
});

describe('pathSegments', () => {
  it('splits path into segments', () => {
    expect(pathSegments('/a/b/c')).toEqual(['a', 'b', 'c']);
  });
});

describe('matchPath', () => {
  it('matches a simple path', () => {
    expect(matchPath('/a/b', '/a/b')).toBe(true);
  });

  it('does not match different paths', () => {
    expect(matchPath('/a/b', '/a/c')).toBe(false);
  });
});
