import { describe, it, expect } from 'vitest';
import { noop, identity } from '../common';

describe('noop', () => {
  it('returns undefined', () => {
    expect(noop()).toBeUndefined();
  });
});

describe('identity', () => {
  it('returns the same value', () => {
    expect(identity(42)).toBe(42);
    expect(identity('hello')).toBe('hello');
  });
});
