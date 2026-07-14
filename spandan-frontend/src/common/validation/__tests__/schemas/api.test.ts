import { describe, it, expect } from 'vitest';
import { z } from 'zod/v4';
import {
  createRequestValidator,
  createSafeRequestValidator,
  createResponseValidator,
  paginatedResponseSchema,
  errorResponseSchema,
} from '../../schemas/api';

const testSchema = z.object({ name: z.string().min(1) });

describe('createRequestValidator', () => {
  it('validates and returns data on success', () => {
    const validate = createRequestValidator(testSchema);
    expect(validate({ name: 'test' })).toEqual({ name: 'test' });
  });

  it('throws on validation failure', () => {
    const validate = createRequestValidator(testSchema);
    expect(() => validate({ name: '' })).toThrow();
  });
});

describe('createSafeRequestValidator', () => {
  it('validates and returns data on success', () => {
    const validator = createSafeRequestValidator(testSchema);
    expect(validator.validate({ name: 'test' })).toEqual({ name: 'test' });
    expect(validator.errors()).toBeNull();
  });

  it('throws with validationErrors on failure', () => {
    const validator = createSafeRequestValidator(testSchema);
    try {
      validator.validate({ name: '' });
    } catch (e: unknown) {
      const err = e as { validationErrors: unknown };
      expect(err.validationErrors).toBeDefined();
      expect(Array.isArray(err.validationErrors)).toBe(true);
    }
  });
});

describe('createResponseValidator', () => {
  it('parses in dev mode', () => {
    const validate = createResponseValidator(testSchema);
    expect(validate({ name: 'test' })).toEqual({ name: 'test' });
  });
});

describe('paginatedResponseSchema', () => {
  it('validates paginated response', () => {
    const schema = paginatedResponseSchema(testSchema);
    const result = schema.safeParse({
      items: [{ name: 'a' }, { name: 'b' }],
      total: 2,
      page: 1,
      pageSize: 10,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid items', () => {
    const schema = paginatedResponseSchema(testSchema);
    const result = schema.safeParse({
      items: [{ name: '' }],
      total: 1,
      page: 1,
      pageSize: 10,
    });
    expect(result.success).toBe(false);
  });
});

describe('errorResponseSchema', () => {
  it('parses standard error response', () => {
    const result = errorResponseSchema.safeParse({
      code: 'VALIDATION_ERROR',
      message: 'Invalid input',
    });
    expect(result.success).toBe(true);
  });

  it('parses error with field errors', () => {
    const result = errorResponseSchema.safeParse({
      code: 'FIELD_ERROR',
      message: 'Invalid fields',
      fieldErrors: [{ field: 'email', message: 'Email is taken' }],
    });
    expect(result.success).toBe(true);
  });
});
