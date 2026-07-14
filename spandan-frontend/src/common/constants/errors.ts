export const ERROR_NETWORK = "Can't reach the server. Check your connection and try again." as const;
export const ERROR_UNAUTHORIZED = 'Email or password is incorrect.' as const;
export const ERROR_FORBIDDEN = "You don't have access to this resource." as const;
export const ERROR_NOT_FOUND = "We couldn't find what you were looking for." as const;
export const ERROR_ACCOUNT_LOCKED = 'Your account is temporarily locked. Try again later or contact an administrator.' as const;
export const ERROR_RATE_LIMITED = 'Too many requests. Try again shortly.' as const;
export const ERROR_TIMEOUT = 'The request took too long. Try again.' as const;
export const ERROR_GENERIC = 'Something went wrong. Please try again.' as const;
export const ERROR_SESSION_EXPIRED = 'Your session has ended. Please sign in again.' as const;
export const ERROR_MAINTENANCE = 'Spandan is currently under maintenance. Please check back shortly.' as const;

/**
 * Translation keys corresponding to each error constant. Modules that want
 * to localize can use `useTranslate('errors')` and look up the key from this
 * map. The constants themselves remain the English fallback.
 */
export const ERROR_KEYS = {
  network: 'errors:network',
  unauthorized: 'errors:unauthorized',
  forbidden: 'errors:forbidden',
  not_found: 'errors:not_found',
  account_locked: 'errors:account_locked',
  rate_limited: 'errors:rate_limited',
  timeout: 'errors:timeout',
  generic: 'errors:generic',
  session_expired: 'errors:session_expired',
  maintenance: 'errors:maintenance',
} as const;

export type ErrorKey = keyof typeof ERROR_KEYS;
export type ErrorTranslationKey = (typeof ERROR_KEYS)[ErrorKey];
