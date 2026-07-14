import type { AppError } from '../../types/errors/appError';

export function normalizeError(err: unknown): AppError {
  if (err && typeof err === 'object' && 'message' in err && 'code' in err) {
    return err as AppError;
  }
  if (err instanceof Error) {
    return {
      message: err.message,
      code: 'UNKNOWN',
      severity: 'error',
      timestamp: new Date().toISOString(),
    };
  }
  return {
    message: String(err ?? 'An unknown error occurred'),
    code: 'UNKNOWN',
    severity: 'error',
    timestamp: new Date().toISOString(),
  };
}
