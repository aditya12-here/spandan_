import { z } from 'zod/v4';
import { zodToFieldErrors } from '../helpers/errors';

export function createRequestValidator<T extends z.ZodType>(
  schema: T,
): (data: unknown) => z.infer<T> {
  return (data: unknown): z.infer<T> => {
    return schema.parse(data);
  };
}

export interface SafeRequestValidatorResult<T> {
  validate: (data: unknown) => T;
  errors: () => ReturnType<typeof zodToFieldErrors> | null;
}

export function createSafeRequestValidator<T extends z.ZodType>(
  schema: T,
): SafeRequestValidatorResult<z.infer<T>> {
  let lastErrors: ReturnType<typeof zodToFieldErrors> | null = null;
  return {
    validate: (data: unknown): z.infer<T> => {
      const result = schema.safeParse(data);
      if (!result.success) {
        lastErrors = zodToFieldErrors(result.error);
        throw { validationErrors: lastErrors };
      }
      lastErrors = null;
      return result.data;
    },
    errors: () => lastErrors,
  };
}

export function createResponseValidator<T extends z.ZodType>(
  schema: T,
  options?: { strict?: boolean },
): (data: unknown) => z.infer<T> {
  const isStrict = options?.strict ?? true;
  return (data: unknown): z.infer<T> => {
    if (import.meta.env.DEV || isStrict) {
      return schema.parse(data);
    }
    return data as z.infer<T>;
  };
}

export const paginatedResponseSchema = <T extends z.ZodType>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: z.number(),
    page: z.number(),
    pageSize: z.number(),
  });

export const cursorResponseSchema = <T extends z.ZodType>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    nextCursor: z.string().nullable(),
    hasMore: z.boolean(),
  });

export const errorResponseSchema = z.object({
  code: z.string(),
  message: z.string(),
  fieldErrors: z.array(z.object({
    field: z.string(),
    message: z.string(),
    code: z.string().optional(),
  })).optional(),
});
