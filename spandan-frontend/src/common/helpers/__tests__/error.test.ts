import { describe, it, expect } from 'vitest';
import { normalizeError, errorMessage, isErrorLike, safeJsonParse } from '../error';

describe('error re-exports', () => {
  it('normalizeError', () => {
    const err = normalizeError(new Error('test'));
    expect(err).toHaveProperty('message', 'test');
    expect(err).toHaveProperty('code', 'UNKNOWN');
  });

  it('errorMessage', () => {
    expect(typeof errorMessage(new Error('test'))).toBe('string');
  });

  it('isErrorLike', () => {
    expect(isErrorLike(new Error('test'))).toBe(true);
    expect(isErrorLike('string')).toBe(false);
  });

  it('safeJsonParse', () => {
    expect(safeJsonParse('{"a":1}')).toEqual({ a: 1 });
    expect(safeJsonParse('invalid')).toBeNull();
  });
});
