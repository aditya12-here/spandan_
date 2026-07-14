import { describe, it, expect } from 'vitest';
import { normalizeError, errorMessage, isErrorLike, safeJsonParse } from '../error';

describe('normalizeError', () => {
  it('normalizes an Error object', () => {
    const result = normalizeError(new Error('test error'));
    expect(result.message).toBe('test error');
    expect(result.severity).toBe('error');
  });

  it('normalizes a string', () => {
    const result = normalizeError('string error');
    expect(result.message).toBe('string error');
  });
});

describe('errorMessage', () => {
  it('extracts message from Error', () => {
    expect(errorMessage(new Error('hello'))).toBe('hello');
  });

  it('extracts message from string', () => {
    expect(errorMessage('hello')).toBe('hello');
  });

  it('returns default for unknown', () => {
    expect(errorMessage(null)).toBe('An unknown error occurred');
  });
});

describe('isErrorLike', () => {
  it('returns true for Error-like objects', () => {
    expect(isErrorLike({ message: 'test' })).toBe(true);
  });

  it('returns false for non-objects', () => {
    expect(isErrorLike('test')).toBe(false);
  });
});

describe('safeJsonParse', () => {
  it('parses valid JSON', () => {
    expect(safeJsonParse<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
  });

  it('returns null for invalid JSON', () => {
    expect(safeJsonParse('invalid')).toBeNull();
  });
});
