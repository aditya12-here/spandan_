import { describe, it, expect } from 'vitest';
import { generateIdempotencyKey, isDuplicate } from '../utils/idempotencyKey';

describe('generateIdempotencyKey', () => {
  it('includes session and question ids', () => {
    const key = generateIdempotencyKey('session-1', 'question-1');
    expect(key).toContain('session-1');
    expect(key).toContain('question-1');
  });

  it('produces unique keys on successive calls', () => {
    const a = generateIdempotencyKey('s', 'q');
    const b = generateIdempotencyKey('s', 'q');
    expect(a).not.toBe(b);
  });
});

describe('isDuplicate', () => {
  it('returns false first time, true second time', () => {
    const seen = new Set<string>();
    expect(isDuplicate('key-1', seen)).toBe(false);
    expect(isDuplicate('key-1', seen)).toBe(true);
  });
});
