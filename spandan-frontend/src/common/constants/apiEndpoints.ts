/**
 * API endpoints � single source of truth for every REST API path.
 *
 * Paths are gateway-relative (Vite dev proxy / production gateway both
 * serve under `/api`). Do NOT include the base URL here.
 *
 * Convention:
 *   - Grouped by backend service
 *   - Static paths as `const` strings
 *   - Dynamic paths use template-literal helper functions
 */

// ========================
// Auth Service (8081)
// ========================

export const AUTH_LOGIN = '/api/v1/auth/login' as const;
export const AUTH_LOGOUT = '/api/v1/auth/logout' as const;
export const AUTH_REFRESH = '/api/v1/auth/refresh' as const;
export const AUTH_ME = '/api/v1/auth/me' as const;

// ========================
// Sessions (Teacher / Polling)
// ========================

/** List sessions (teacher). */
export const SESSIONS_LIST = '/v1/sessions' as const;

/** Single session by ID. */
export function sessionDetail(id: string): string {
  return `/v1/sessions/${encodeURIComponent(id)}`;
}

/** Start a session. */
export function sessionStart(id: string): string {
  return `/v1/sessions/${encodeURIComponent(id)}/start`;
}

/** End a session. */
export function sessionEnd(id: string): string {
  return `/v1/sessions/${encodeURIComponent(id)}/end`;
}

// ========================
// Analytics (Student / Teacher / Admin)
// ========================

/** Student analytics by student ID. */
export function analyticsStudent(studentId: string): string {
  return `/v1/analytics/student/${encodeURIComponent(studentId)}`;
}

/** Teacher analytics by teacher ID. */
export function analyticsTeacher(teacherId: string): string {
  return `/v1/analytics/teacher/${encodeURIComponent(teacherId)}`;
}

/** Leaderboard for a session. */
export function analyticsLeaderboard(sessionId: string): string {
  return `/v1/analytics/leaderboard/${encodeURIComponent(sessionId)}`;
}

/** Admin analytics overview. */
export const ANALYTICS_ADMIN = '/v1/analytics/admin' as const;

// ========================
// Notifications
// ========================

/** Get notification history. */
export const NOTIFICATIONS_LIST = '/v1/notifications' as const;

/** Mark notifications as read. */
export const NOTIFICATIONS_MARK_READ = '/v1/notifications/read' as const;

// ========================
// Profile
// ========================

export const PROFILE_GET = '/v1/profile' as const;
export function profileUpdate(): string {
  return '/v1/profile';
}

// ========================
// Sessions (Student)
// ========================

/** Current active question for a live session (polling). */
export function sessionCurrentQuestion(sessionId: string): string {
  return `/v1/sessions/${encodeURIComponent(sessionId)}/current-question`;
}

// ========================
// Notifications (additional)
// ========================

/** Unread notification count. */
export const NOTIFICATIONS_UNREAD_COUNT = '/v1/notifications/unread-count' as const;

// ========================
// Questions / Review (Admin)
// ========================

export const QUESTIONS_LIST = '/v1/questions' as const;

export function questionDetail(id: string): string {
  return `/v1/questions/${encodeURIComponent(id)}`;
}

export const REVIEW_QUEUE = '/v1/reviews' as const;

export function reviewDetail(id: string): string {
  return `/v1/reviews/${encodeURIComponent(id)}`;
}

// ========================
// Upload / Download
// ========================

export const UPLOAD = '/v1/upload' as const;

/** Download a file by key. */
export function downloadFile(key: string): string {
  return `/v1/download/${encodeURIComponent(key)}`;
}

// ========================
// WebSocket topics (for reference)
// ========================
//
// These are STOMP topics, NOT REST endpoints.
// They live here for documentation purposes only.
//
// Per-user:  /user/{userId}/queue/notifications
// Per-topic: /topic/poll/{sessionId}/started
//            /topic/poll/{sessionId}/ended
//            /topic/poll/{sessionId}/current-question
//            /topic/session/{sessionId}/event
