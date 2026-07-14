import axios from 'axios';

/**
 * ApiError — single normalized error class for every non-2xx response.
 *
 * Decision D-10. Components handle errors uniformly; UI state
 * (banner / inline / toast) is a UI choice, not a parsing choice.
 *
 * Fields:
 *   - status: HTTP status code (0 if network error)
 *   - code:   machine-readable error code (e.g. 'INVALID_CREDENTIALS', 'RATE_LIMITED')
 *   - retryAfter: seconds, populated from `Retry-After` header on 429
 *   - details: raw response body for debugging
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: unknown;
  public readonly retryAfter: number | undefined;
  /** True when the request never reached the server (network failure). */
  public readonly isNetwork: boolean;

  constructor(
    message: string,
    status: number,
    code: string,
    details?: unknown,
    retryAfter?: number,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
    this.isNetwork = status === 0;
  }

  /** Convenience: 4xx (client error). */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /** Convenience: 5xx (server error). */
  get isServerError(): boolean {
    return this.status >= 500 && this.status < 600;
  }

  /** Convenience: 429 with a Retry-After. */
  get isRateLimited(): boolean {
    return this.status === 429 && typeof this.retryAfter === 'number';
  }
}

/**
 * Coerce an HTTP status into a sensible error code when the backend
 * didn't return a structured `{ code, message }` body.
 */
function statusCodeToCode(status: number): string {
  if (status === 0) return 'NETWORK';
  if (status === 400) return 'BAD_REQUEST';
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 408) return 'TIMEOUT';
  if (status === 409) return 'CONFLICT';
  if (status === 422) return 'UNPROCESSABLE_ENTITY';
  if (status === 423) return 'ACCOUNT_LOCKED';
  if (status === 429) return 'RATE_LIMITED';
  if (status >= 500 && status < 600) return 'SERVER_ERROR';
  return 'UNKNOWN';
}

/**
 * Normalize any error into an `ApiError`. Idempotent — if the input is
 * already an `ApiError`, it is returned unchanged.
 */
export function normalizeApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;

  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? 0;
    const data = err.response?.data as
      | { code?: string; message?: string; error?: { code?: string; message?: string } }
      | undefined;
    const code = data?.code ?? data?.error?.code ?? statusCodeToCode(status);
    const message = data?.message ?? data?.error?.message ?? err.message ?? 'Network error';

    const retryAfterHeader = err.response?.headers?.['retry-after'];
    const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : undefined;

    return new ApiError(message, status, code, data, retryAfter);
  }

  // Non-axios error (plain Error, string, etc.).
  if (err instanceof Error) {
    return new ApiError(err.message, 0, 'UNKNOWN', { originalName: err.name });
  }
  return new ApiError('Unknown error', 0, 'UNKNOWN', err);
}

/**
 * Map an `ApiError` to a user-friendly message.
 * Use in components that don't have a richer error display.
 */
export function apiErrorMessage(err: ApiError): string {
  switch (err.code) {
    case 'NETWORK':
      return "Can't reach the server. Check your connection and try again.";
    case 'UNAUTHORIZED':
    case 'INVALID_CREDENTIALS':
      return 'Email or password is incorrect.';
    case 'FORBIDDEN':
      return "You don't have access to this resource.";
    case 'NOT_FOUND':
      return "We couldn't find what you were looking for.";
    case 'ACCOUNT_LOCKED':
      return 'Your account is temporarily locked. Try again later or contact an administrator.';
    case 'RATE_LIMITED':
      return err.retryAfter
        ? `Too many requests. Try again in ${err.retryAfter} seconds.`
        : 'Too many requests. Try again shortly.';
    case 'TIMEOUT':
      return 'The request took too long. Try again.';
    case 'SERVER_ERROR':
    case 'CONFLICT':
    case 'UNPROCESSABLE_ENTITY':
    case 'BAD_REQUEST':
    case 'UNKNOWN':
    default:
      return 'Something went wrong. Please try again.';
  }
}