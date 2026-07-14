import type { FieldErrorWithPath } from './errors';

export function mergeErrors(
  existing: FieldErrorWithPath[],
  incoming: FieldErrorWithPath[],
): FieldErrorWithPath[] {
  const map = new Map<string, FieldErrorWithPath>();
  for (const err of [...existing, ...incoming]) {
    if (!map.has(err.path)) {
      map.set(err.path, err);
    }
  }
  return Array.from(map.values());
}

export function hasFieldError(errors: FieldErrorWithPath[], field: string): boolean {
  return errors.some((e) => e.field === field || e.path === field);
}

export function getFieldError(errors: FieldErrorWithPath[], field: string): FieldErrorWithPath | undefined {
  return errors.find((e) => e.field === field || e.path === field);
}
