import type { AppError } from '../../types/errors/appError';
import { normalizeError } from './normalizeError';

export async function safeAsync<T>(
  fn: () => Promise<T>,
): Promise<[AppError | null, T | null]> {
  try {
    const result = await fn();
    return [null, result];
  } catch (err) {
    return [normalizeError(err), null];
  }
}
