import { describe, it, expect } from 'vitest';
import { z } from 'zod/v4';
import { zodToFieldErrors, fieldErrorsToMap, fieldErrorsToRHF, extractFieldErrors } from '../../helpers/errors';

const testSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.coerce.number().min(18, 'Must be 18 or older'),
});

describe('zodToFieldErrors', () => {
  it('maps Zod issues to FieldErrorWithPath[]', () => {
    const result = testSchema.safeParse({ name: '', age: 15 });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = zodToFieldErrors(result.error);
      expect(errors.length).toBeGreaterThanOrEqual(2);
      expect(errors[0]).toHaveProperty('field');
      expect(errors[0]).toHaveProperty('message');
      expect(errors[0]).toHaveProperty('code');
    }
  });
});

describe('fieldErrorsToMap', () => {
  it('converts FieldErrorWithPath[] to Record<string, string>', () => {
    const result = testSchema.safeParse({ name: '', age: 15 });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = zodToFieldErrors(result.error);
      const map = fieldErrorsToMap(errors);
      expect(map).toHaveProperty('name');
      expect(map).toHaveProperty('age');
      expect(typeof map.name).toBe('string');
    }
  });
});

describe('fieldErrorsToRHF', () => {
  it('converts to RHF-compatible format', () => {
    const result = testSchema.safeParse({ name: '', age: 15 });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = zodToFieldErrors(result.error);
      const rhf = fieldErrorsToRHF(errors);
      expect(rhf.name).toHaveProperty('message');
      expect(rhf.name).toHaveProperty('type');
    }
  });
});

describe('extractFieldErrors', () => {
  it('handles API field errors', () => {
    const apiError = {
      fieldErrors: [
        { field: 'email', message: 'Email is taken', code: 'DUPLICATE' },
      ],
    };
    const result = extractFieldErrors(apiError);
    expect(result.fieldErrors).toHaveLength(1);
    expect(result.globalError).toBeNull();
  });

  it('handles global error', () => {
    const apiError = { message: 'Server error' };
    const result = extractFieldErrors(apiError);
    expect(result.fieldErrors).toHaveLength(0);
    expect(result.globalError).toBe('Server error');
  });

  it('handles null input', () => {
    const result = extractFieldErrors(null);
    expect(result.fieldErrors).toHaveLength(0);
    expect(result.globalError).toBe('Something went wrong. Please try again.');
  });
});
