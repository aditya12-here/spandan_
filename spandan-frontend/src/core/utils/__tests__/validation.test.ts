import { describe, it, expect } from 'vitest';
import { isEmail, isUrl, isUuid, isPhoneE164, isEmpty } from '../validation';

describe('isEmail', () => {
  it('returns true for valid email', () => {
    expect(isEmail('user@example.com')).toBe(true);
  });

  it('returns false for invalid email', () => {
    expect(isEmail('not-an-email')).toBe(false);
  });
});

describe('isUrl', () => {
  it('returns true for valid URL', () => {
    expect(isUrl('https://example.com')).toBe(true);
  });

  it('returns false for invalid URL', () => {
    expect(isUrl('not-a-url')).toBe(false);
  });
});

describe('isUuid', () => {
  it('returns true for valid UUID', () => {
    expect(isUuid('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
  });

  it('returns false for invalid UUID', () => {
    expect(isUuid('not-a-uuid')).toBe(false);
  });
});

describe('isPhoneE164', () => {
  it('returns true for valid E.164 phone', () => {
    expect(isPhoneE164('+14155552671')).toBe(true);
  });

  it('returns false for invalid phone', () => {
    expect(isPhoneE164('555-2671')).toBe(false);
  });
});

describe('isEmpty', () => {
  it('returns true for empty string', () => {
    expect(isEmpty('')).toBe(true);
  });

  it('returns true for whitespace', () => {
    expect(isEmpty('   ')).toBe(true);
  });

  it('returns false for non-empty string', () => {
    expect(isEmpty('hello')).toBe(false);
  });

  it('returns true for null', () => {
    expect(isEmpty(null)).toBe(true);
  });
});
