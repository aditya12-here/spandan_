/**
 * Timeouts and timing constants — single source of truth for every
 * duration, interval, and retry schedule in the application.
 *
 * All values are in milliseconds. Each constant is documented with its
 * purpose and the architectural decision that established it.
 */

// ========================
// API / HTTP
// ========================

/** Default Axios request timeout (15 seconds). */
export const API_TIMEOUT = 15_000 as const;

// ========================
// TanStack Query
// ========================

/** Default staleTime for queries — most dashboard data is fresh for 30s. */
export const QUERY_STALE_TIME = 30_000 as const;

/** Default gcTime (garbage collection) for queries — 5 minutes. */
export const QUERY_GC_TIME = 300_000 as const; // 5 minutes

/** StaleTime for notification queries — 60 seconds (less critical). */
export const QUERY_STALE_TIME_NOTIFICATIONS = 60_000 as const;

/** StaleTime for admin analytics queries — 60 seconds. */
export const QUERY_STALE_TIME_ADMIN_ANALYTICS = 60_000 as const;

// ========================
// Retry / backoff (REST)
// ========================

/** Maximum number of retries for idempotent 5xx requests. */
export const REST_MAX_RETRIES = 2 as const;

/** Backoff schedule for 5xx retries — 2 retries at 250ms, 750ms. */
export const REST_BACKOFF_MS = [250, 750] as const;

/** Maximum retry delay for TanStack Query exponential backoff. */
export const QUERY_RETRY_MAX_DELAY = 30_000 as const;

// ========================
// WebSocket / STOMP
// ========================

/** STOMP heartbeat incoming interval (10 seconds). */
export const WS_HEARTBEAT_INCOMING = 10_000 as const;

/** STOMP heartbeat outgoing interval (10 seconds). */
export const WS_HEARTBEAT_OUTGOING = 10_000 as const;

/** Maximum number of reconnect attempts before marking connection as error. */
export const WS_RECONNECT_MAX_ATTEMPTS = 10 as const;

/** Base delay for WebSocket reconnect exponential backoff (1 second). */
export const WS_RECONNECT_BASE_DELAY = 1_000 as const;

/** Maximum delay for WebSocket reconnect backoff (30 seconds). */
export const WS_RECONNECT_MAX_DELAY = 30_000 as const;

/** Random jitter added to reconnect delay (0–250ms). */
export const WS_RECONNECT_JITTER = 250 as const;

// ========================
// Session management
// ========================

/** Seconds before token expiry to show the session warning dialog. */
export const SESSION_EXPIRY_WARNING_SECONDS = 60 as const;

/** Interval (ms) to check token expiry status. */
export const SESSION_EXPIRY_CHECK_INTERVAL = 30_000 as const;

// ========================
// UI timing
// ========================

/** Route transition cross-fade duration (ms). */
export const ROUTE_TRANSITION_DURATION = 100 as const;

/** Debounce delay for async validation (ms). */
export const ASYNC_VALIDATION_DEBOUNCE = 300 as const;
