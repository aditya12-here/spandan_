import type { ZodError, ZodIssue } from 'zod';
import type { FieldError } from '@/core/types/forms/fieldError';

export interface FieldErrorWithPath extends FieldError {
  path: string;
}

export function zodToFieldErrors(zodError: ZodError): FieldErrorWithPath[] {
  return zodError.issues.map(zodIssueToFieldError);
}

function zodIssueToFieldError(issue: ZodIssue): FieldErrorWithPath {
  const path = issue.path.length > 0 ? issue.path.join('.') : '_global';
  return {
    field: path,
    message: issue.message,
    code: issue.code,
    path,
  };
}

export function fieldErrorsToMap(errors: FieldErrorWithPath[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const err of errors) {
    const key = err.field;
    if (!map[key]) {
      map[key] = err.message;
    }
  }
  return map;
}

export function fieldErrorsToRHF(errors: FieldErrorWithPath[]): Record<string, { message: string; type?: string }> {
  const map: Record<string, { message: string; type?: string }> = {};
  for (const err of errors) {
    const key = err.field;
    if (!map[key]) {
      map[key] = { message: err.message, type: err.code };
    }
  }
  return map;
}

export function extractFieldErrors(apiError: unknown): { fieldErrors: FieldErrorWithPath[]; globalError: string | null } {
  if (!apiError || typeof apiError !== 'object') {
    return { fieldErrors: [], globalError: 'Something went wrong. Please try again.' };
  }

  const err = apiError as Record<string, unknown>;

  const rawFieldErrors = err.fieldErrors ?? err.fields ?? err.errors;
  if (Array.isArray(rawFieldErrors)) {
    const fieldErrors: FieldErrorWithPath[] = rawFieldErrors
      .filter((fe): fe is Record<string, unknown> => fe != null && typeof fe === 'object')
      .map((fe) => ({
        field: String(fe.field ?? fe.path ?? '_global'),
        message: String(fe.message ?? 'Invalid value.'),
        code: fe.code ? String(fe.code) : undefined,
        path: String(fe.field ?? fe.path ?? '_global'),
      }));
    return { fieldErrors, globalError: null };
  }

  const message = err.message ? String(err.message) : null;
  return { fieldErrors: [], globalError: message };
}
