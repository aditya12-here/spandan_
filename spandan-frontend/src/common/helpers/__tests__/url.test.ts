import { describe, it, expect } from 'vitest';
import { stripTrailingSlash, pathSegments, parseUrl, parseSearchParams, normalizePath, joinPath, buildSearchString } from '../url';

describe('url re-exports', () => {
  it('stripTrailingSlash', () => {
    expect(stripTrailingSlash('/path/')).toBe('/path');
  });

  it('pathSegments', () => {
    expect(pathSegments('/a/b/c')).toEqual(['a', 'b', 'c']);
  });

  it('parseUrl', () => {
    const url = parseUrl('https://example.com/path?q=1');
    expect(url).toBeInstanceOf(URL);
    expect(url?.hostname).toBe('example.com');
  });

  it('parseSearchParams', () => {
    const params = parseSearchParams('?q=hello&page=1');
    expect(params.q).toBe('hello');
  });

  it('normalizePath', () => {
    expect(typeof normalizePath('/path//to///file')).toBe('string');
  });

  it('joinPath', () => {
    expect(joinPath('/a', '/b', 'c')).toBe('a/b/c');
  });

  it('buildSearchString', () => {
    const str = buildSearchString({ q: 'test', page: '1' });
    expect(str).toContain('q=test');
    expect(str).toContain('page=1');
  });
});
