/**
 * Route paths � single source of truth for every URL in the application.
 *
 * Every route path used across routeRegistry, navigation, workspace landing,
 * guards, and component navigate() calls should reference these constants.
 *
 * Convention:
 *   - Static paths: `ROUTE.*`
 *   - Dynamic paths use template literals via helper functions
 *   - Groups: PUBLIC, STUDENT, TEACHER, ADMIN, SHARED, ERROR
 */

// ========================
// Public (unauthenticated)
// ========================

export const ROUTE_HOME = '/' as const;
export const ROUTE_LOGIN = '/login' as const;
export const ROUTE_FORGOT_PASSWORD = '/forgot-password' as const;
export const ROUTE_OTP = '/otp' as const;

// ========================
// Error / status pages
// ========================

export const ROUTE_UNAUTHORIZED = '/unauthorized' as const;
export const ROUTE_NOT_FOUND = '/404' as const;
export const ROUTE_SERVER_ERROR = '/500' as const;
export const ROUTE_MAINTENANCE = '/maintenance' as const;

// ========================
// Student workspace
// ========================

export const ROUTE_STUDENT_ROOT = '/student' as const;
export const ROUTE_STUDENT_HOME = '/student/home' as const;
export const ROUTE_STUDENT_LIVE_SESSION = '/student/live-session' as const;
export const ROUTE_STUDENT_ANALYTICS = '/student/analytics' as const;
export const ROUTE_STUDENT_LEADERBOARD = '/student/leaderboard' as const;
export const ROUTE_STUDENT_LEARNING_SUPPORT = '/student/learning-support' as const;
export const ROUTE_STUDENT_NOTIFICATIONS = '/student/notifications' as const;
export const ROUTE_STUDENT_PROFILE = '/student/profile' as const;

/** Dynamic route: student live session with a specific session ID. */
export function routeStudentLiveSession(sessionId: string): string {
  return `/student/live-session/${encodeURIComponent(sessionId)}`;
}

// ========================
// Teacher workspace
// ========================

export const ROUTE_TEACHER_ROOT = '/teacher' as const;
export const ROUTE_TEACHER_DASHBOARD = '/teacher/dashboard' as const;
export const ROUTE_TEACHER_SESSIONS = '/teacher/sessions' as const;
export const ROUTE_TEACHER_ANALYTICS = '/teacher/analytics' as const;
export const ROUTE_TEACHER_STUDENTS = '/teacher/students' as const;
export const ROUTE_TEACHER_QUESTION_GENERATION = '/teacher/question-generation' as const;
export const ROUTE_TEACHER_TRANSCRIPT = '/teacher/transcript' as const;
export const ROUTE_TEACHER_LIVE_MONITORING = '/teacher/live-monitoring' as const;
export const ROUTE_TEACHER_INTERVENTIONS = '/teacher/interventions' as const;
export const ROUTE_TEACHER_RESOURCES = '/teacher/resources' as const;
export const ROUTE_TEACHER_RESOURCES_HISTORY = '/teacher/resources/history' as const;
export const ROUTE_TEACHER_NOTIFICATIONS = '/teacher/notifications' as const;

/** Dynamic route: teacher session detail with a specific session ID. */
export function routeTeacherSessionDetail(sessionId: string): string {
  return `/teacher/sessions/${encodeURIComponent(sessionId)}`;
}

// ========================
// Admin workspace
// ========================

export const ROUTE_ADMIN_ROOT = '/admin' as const;
export const ROUTE_ADMIN_DASHBOARD = '/admin/dashboard' as const;
export const ROUTE_ADMIN_REVIEW_QUEUE = '/admin/review-queue' as const;
export const ROUTE_ADMIN_QUESTION_EDITOR = '/admin/question-editor' as const;
export const ROUTE_ADMIN_PUBLISH = '/admin/publish' as const;
export const ROUTE_ADMIN_LIVE_CONTROL = '/admin/live-control' as const;
export const ROUTE_ADMIN_QUESTION_LIBRARY = '/admin/question-library' as const;
export const ROUTE_ADMIN_EVALUATION_PROFILES = '/admin/evaluation-profiles' as const;
export const ROUTE_ADMIN_NOTIFICATIONS = '/admin/notifications' as const;

/** Dynamic route: admin review detail with a specific review ID. */
export function routeAdminReviewDetail(reviewId: string): string {
  return `/admin/review-queue/${encodeURIComponent(reviewId)}`;
}

// ========================
// Shared (cross-role)
// ========================

export const ROUTE_SETTINGS = '/settings' as const;
export const ROUTE_HELP = '/help' as const;

// ========================
// Dev / showcase
// ========================

export const ROUTE_DATA_DISPLAY = '/data-display' as const;

// ========================
// Workspace landing map
// ========================

import type { SpandanRole } from '@/common/permissions/models';

/** Canonical landing route for each role workspace. */
export const WORKSPACE_LANDING: Record<SpandanRole, string> = {
  STUDENT: ROUTE_STUDENT_HOME,
  TEACHER: ROUTE_TEACHER_DASHBOARD,
  ADMIN: ROUTE_ADMIN_DASHBOARD,
} as const;
