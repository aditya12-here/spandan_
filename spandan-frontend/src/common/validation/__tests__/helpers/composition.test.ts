import { describe, it, expect } from 'vitest';
import { mergeErrors, hasFieldError, getFieldError } from '../../helpers/composition';
import type { FieldErrorWithPath } from '../../helpers/errors';

const err1: FieldErrorWithPath = { field: 'email', path: 'email', message: 'Required', code: 'too_small' };
const err2: FieldErrorWithPath = { field: 'password', path: 'password', message: 'Too short', code: 'too_small' };
const err3: FieldErrorWithPath = { field: 'email', path: 'email', message: 'Taken', code: 'custom' };

describe('mergeErrors', () => {
  it('deduplicates by path, keeping first occurrence', () => {
    const result = mergeErrors([err1, err2], [err3]);
    expect(result).toHaveLength(2);
    expect(result.find((e) => e.field === 'email')?.message).toBe('Required');
  });

  it('returns empty array when no errors', () => {
    expect(mergeErrors([], [])).toEqual([]);
  });
});

describe('hasFieldError', () => {
  it('returns true when field exists', () => {
    expect(hasFieldError([err1, err2], 'email')).toBe(true);
  });

  it('returns false when field does not exist', () => {
    expect(hasFieldError([err1, err2], 'name')).toBe(false);
  });
});

describe('getFieldError', () => {
  it('returns error for existing field', () => {
    const result = getFieldError([err1, err2], 'email');
    expect(result?.message).toBe('Required');
  });

  it('returns undefined for missing field', () => {
    expect(getFieldError([err1, err2], 'name')).toBeUndefined();
  });
});
