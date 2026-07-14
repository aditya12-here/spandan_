import { describe, it, expect } from 'vitest';
import {
  emailSchema,
  passwordSchema,
  phoneSchema,
  urlSchema,
  uuidSchema,
  slugSchema,
  searchSchema,
  requiredTextSchema,
  idSchema,
  dateRangeSchema,
} from '../../schemas/common';

describe('emailSchema', () => {
  it('accepts valid email', () => {
    expect(emailSchema.safeParse('user@example.com').success).toBe(true);
  });

  it('rejects invalid email', () => {
    expect(emailSchema.safeParse('not-email').success).toBe(false);
  });

  it('rejects empty email', () => {
    expect(emailSchema.safeParse('').success).toBe(false);
  });

  it('trims whitespace', () => {
    const result = emailSchema.safeParse('  user@example.com  ');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe('user@example.com');
    }
  });
});

describe('passwordSchema', () => {
  it('accepts valid password', () => {
    expect(passwordSchema.safeParse('Password1').success).toBe(true);
  });

  it('rejects short password (< 8 chars)', () => {
    expect(passwordSchema.safeParse('Ab1').success).toBe(false);
  });

  it('rejects password without letter', () => {
    expect(passwordSchema.safeParse('12345678').success).toBe(false);
  });

  it('rejects password without number', () => {
    expect(passwordSchema.safeParse('abcdefgh').success).toBe(false);
  });

  it('rejects empty password', () => {
    expect(passwordSchema.safeParse('').success).toBe(false);
  });
});

describe('phoneSchema', () => {
  it('accepts valid phone', () => {
    expect(phoneSchema.safeParse('+1234567890').success).toBe(true);
  });

  it('rejects invalid phone', () => {
    expect(phoneSchema.safeParse('abc').success).toBe(false);
  });
});

describe('urlSchema', () => {
  it('accepts valid URL', () => {
    expect(urlSchema.safeParse('https://example.com').success).toBe(true);
  });

  it('rejects invalid URL', () => {
    expect(urlSchema.safeParse('not-a-url').success).toBe(false);
  });
});

describe('uuidSchema', () => {
  it('accepts valid UUID', () => {
    expect(uuidSchema.safeParse('550e8400-e29b-41d4-a716-446655440000').success).toBe(true);
  });

  it('rejects invalid UUID', () => {
    expect(uuidSchema.safeParse('not-a-uuid').success).toBe(false);
  });
});

describe('slugSchema', () => {
  it('accepts valid slug', () => {
    expect(slugSchema.safeParse('my-slug-1').success).toBe(true);
  });

  it('rejects uppercase slug', () => {
    expect(slugSchema.safeParse('My-Slug').success).toBe(false);
  });

  it('rejects slug with spaces', () => {
    expect(slugSchema.safeParse('my slug').success).toBe(false);
  });
});

describe('searchSchema', () => {
  it('accepts valid search', () => {
    expect(searchSchema.safeParse('hello world').success).toBe(true);
  });

  it('rejects overly long search', () => {
    expect(searchSchema.safeParse('a'.repeat(201)).success).toBe(false);
  });
});

describe('requiredTextSchema', () => {
  it('accepts non-empty text', () => {
    expect(requiredTextSchema.safeParse('hello').success).toBe(true);
  });

  it('rejects empty text', () => {
    expect(requiredTextSchema.safeParse('').success).toBe(false);
  });

  it('rejects whitespace-only text', () => {
    expect(requiredTextSchema.safeParse('   ').success).toBe(false);
  });
});

describe('idSchema', () => {
  it('accepts non-empty ID', () => {
    expect(idSchema.safeParse('abc-123').success).toBe(true);
  });

  it('rejects empty ID', () => {
    expect(idSchema.safeParse('').success).toBe(false);
  });
});

describe('dateRangeSchema', () => {
  it('accepts valid date range', () => {
    const result = dateRangeSchema.safeParse({
      start: '2024-01-01T00:00:00.000Z',
      end: '2024-12-31T00:00:00.000Z',
    });
    expect(result.success).toBe(true);
  });

  it('rejects end before start', () => {
    const result = dateRangeSchema.safeParse({
      start: '2024-12-01T00:00:00.000Z',
      end: '2024-01-01T00:00:00.000Z',
    });
    expect(result.success).toBe(false);
  });
});
