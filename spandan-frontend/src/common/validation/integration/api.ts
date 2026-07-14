import type { ZodSchema } from 'zod/v4';
import { zodToFieldErrors, extractFieldErrors } from '../helpers/errors';
import type { FieldErrorWithPath } from '../helpers/errors';

export function validateRequest<T>(schema: ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fieldErrors = zodToFieldErrors(result.error);
    throw { validationErrors: fieldErrors };
  }
  return result.data;
}

export function validateResponse<T>(
  schema: ZodSchema<T>,
  data: unknown,
  options?: { strict?: boolean },
): T {
  const isStrict = options?.strict ?? false;
  if (import.meta.env.DEV || isStrict) {
    const result = schema.safeParse(data);
    if (!result.success) {
      console.warn('[validateResponse] Response does not match schema:', result.error.issues);
    }
  }
  return data as T;
}

export function mapApiErrorsToFieldErrors(
  apiError: unknown,
): { fieldErrors: FieldErrorWithPath[]; globalError: string | null } {
  return extractFieldErrors(apiError);
}
