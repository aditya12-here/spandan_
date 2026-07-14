import { lazy } from 'react';
import { Home, BarChart3, Calendar, Users, FileText, ClipboardList, Send, Activity, Award, BookOpen, Bell, Settings, Library, History } from 'lucide-react';
import type { RouteNode } from './types';

/**
 * routeRegistry — central route tree.
 *
 * Phase 2, Decisions D-1, D-2, D-3, D-7.
 *
 * Each role workspace is a separate Vite chunk via `lazy()`. Sub-routes
 * inside a workspace lazy-load independently as feature pages are added.
 *
 * Authority: backend gateway. Frontend guards mirror only.
 */

const StudentWorkspace = lazy(() => import('@/modules/student/workspace').then((m) => ({ default: m.StudentWorkspace })));
const TeacherWorkspace = lazy(() => import('@/modules/teacher/workspace').then((m) => ({ default: m.TeacherWorkspace })));
const AdminWorkspace = lazy(() => import('@/modules/admin/workspace').then((m) => ({ default: m.AdminWorkspace })));

// Student feature pages
const StudentHome = lazy(() => import('@/modules/student/pages/Home').then((m) => ({ default: m.StudentHome })));
const StudentLiveSession = lazy(() => import('@/modules/student/pages/LiveSession').then((m) => ({ default: m.StudentLiveSession })));
const StudentAnalytics = lazy(() => import('@/modules/student/pages/Analytics').then((m) => ({ default: m.StudentAnalytics })));
const StudentLeaderboard = lazy(() => import('@/modules/student/pages/Leaderboard').then((m) => ({ default: m.StudentLeaderboard })));
const StudentLearningSupport = lazy(() => import('@/modules/student/pages/LearningSupport').then((m) => ({ default: m.StudentLearningSupport })));
const StudentNotifications = lazy(() => import('@/modules/student/pages/Notifications').then((m) => ({ default: m.StudentNotifications })));
const StudentProfile = lazy(() => import('@/modules/student/pages/Profile').then((m) => ({ default: m.StudentProfile })));

// Teacher feature pages
const TeacherDashboard = lazy(() => import('@/modules/teacher/pages/Dashboard').then((m) => ({ default: m.TeacherDashboard })));
const TeacherSessions = lazy(() => import('@/modules/teacher/pages/Sessions').then((m) => ({ default: m.TeacherSessions })));
const TeacherSessionDetail = lazy(() => import('@/modules/teacher/pages/SessionDetail').then((m) => ({ default: m.TeacherSessionDetail })));
const TeacherAnalytics = lazy(() => import('@/modules/teacher/pages/Analytics').then((m) => ({ default: m.TeacherAnalytics })));
const TeacherStudents = lazy(() => import('@/modules/teacher/pages/Students').then((m) => ({ default: m.TeacherStudents })));
const TeacherQuestionGeneration = lazy(() => import('@/modules/teacher/pages/QuestionGeneration').then((m) => ({ default: m.TeacherQuestionGeneration })));
const TeacherTranscript = lazy(() => import('@/modules/teacher/pages/Transcript').then((m) => ({ default: m.TeacherTranscript })));
const TeacherLiveMonitoring = lazy(() => import('@/modules/teacher/pages/LiveMonitoring').then((m) => ({ default: m.TeacherLiveMonitoring })));
const TeacherInterventions = lazy(() => import('@/modules/teacher/pages/Interventions').then((m) => ({ default: m.TeacherInterventions })));
const TeacherResources = lazy(() => import('@/modules/teacher/pages/Resources').then((m) => ({ default: m.TeacherResources })));
const TeacherResourcesHistory = lazy(() => import('@/modules/teacher/pages/ResourcesHistory').then((m) => ({ default: m.TeacherResourcesHistory })));
const TeacherNotifications = lazy(() => import('@/modules/teacher/pages/Notifications').then((m) => ({ default: m.TeacherNotifications })));

// Admin feature pages
const AdminDashboard = lazy(() => import('@/modules/admin/pages/Dashboard').then((m) => ({ default: m.AdminDashboard })));
const AdminReviewQueue = lazy(() => import('@/modules/admin/pages/ReviewQueue').then((m) => ({ default: m.AdminReviewQueue })));
const AdminReviewDetail = lazy(() => import('@/modules/admin/pages/ReviewDetail').then((m) => ({ default: m.AdminReviewDetail })));
const AdminQuestionEditor = lazy(() => import('@/modules/admin/pages/QuestionEditor').then((m) => ({ default: m.AdminQuestionEditor })));
const AdminPublish = lazy(() => import('@/modules/admin/pages/Publish').then((m) => ({ default: m.AdminPublish })));
const AdminLiveControl = lazy(() => import('@/modules/admin/pages/LiveControl').then((m) => ({ default: m.AdminLiveControl })));
const AdminQuestionLibrary = lazy(() => import('@/modules/admin/pages/QuestionLibrary').then((m) => ({ default: m.AdminQuestionLibrary })));
const AdminEvaluationProfiles = lazy(() => import('@/modules/admin/pages/EvaluationProfiles').then((m) => ({ default: m.AdminEvaluationProfiles })));
const AdminNotifications = lazy(() => import('@/modules/admin/pages/Notifications').then((m) => ({ default: m.AdminNotifications })));

// Shared / settings
const SettingsPage = lazy(() => import('@/modules/shared/pages/Settings').then((m) => ({ default: m.Settings })));
const HelpPage = lazy(() => import('@/modules/shared/pages/Help').then((m) => ({ default: m.Help })));

export const routeRegistry: RouteNode[] = [
  // ================== PUBLIC ==================
  {
    id: 'login',
    path: '/login',
    workspace: 'public',
    element: StudentHome, // placeholders, will be replaced below
    guards: [{ kind: 'guest' }],
    meta: { title: 'Sign in', trackInRecents: false },
  },
  {
    id: 'forgot-password',
    path: '/forgot-password',
    workspace: 'public',
    element: StudentHome,
    guards: [{ kind: 'guest' }],
    meta: { title: 'Forgot password', trackInRecents: false },
  },
  {
    id: 'otp',
    path: '/otp',
    workspace: 'public',
    element: StudentHome,
    guards: [{ kind: 'guest' }],
    meta: { title: 'Verify', trackInRecents: false },
  },
  {
    id: 'unauthorized',
    path: '/unauthorized',
    workspace: 'public',
    element: StudentHome,
    meta: { title: 'Not authorized', trackInRecents: false },
  },
  {
    id: 'not-found',
    path: '/404',
    workspace: 'public',
    element: StudentHome,
    meta: { title: 'Page not found', trackInRecents: false },
  },
  {
    id: 'server-error',
    path: '/500',
    workspace: 'public',
    element: StudentHome,
    meta: { title: 'Server error', trackInRecents: false },
  },
  {
    id: 'maintenance',
    path: '/maintenance',
    workspace: 'public',
    element: StudentHome,
    meta: { title: 'Maintenance', trackInRecents: false },
  },
  {
    id: 'data-display',
    path: '/data-display',
    workspace: 'public',
    element: StudentHome,
    meta: { title: 'Data Display Showcase' },
  },

  // ================== STUDENT ==================
  {
    id: 'student-root',
    path: '/student',
    workspace: 'student',
    element: StudentWorkspace,
    guards: [{ kind: 'maintenance' }, { kind: 'auth' }, { kind: 'session' }, { kind: 'role', allow: ['STUDENT'] }],
    meta: { title: 'Student' },
    children: [
      { id: 'student-home', path: '/student/home', workspace: 'student', element: StudentHome, meta: { title: 'Home', icon: Home } },
      { id: 'student-live', path: '/student/live-session/:sessionId', workspace: 'student', element: StudentLiveSession, meta: { title: 'Live Session', icon: Activity } },
      { id: 'student-analytics', path: '/student/analytics', workspace: 'student', element: StudentAnalytics, meta: { title: 'My Analytics', icon: BarChart3 } },
      { id: 'student-leaderboard', path: '/student/leaderboard', workspace: 'student', element: StudentLeaderboard, meta: { title: 'Leaderboard', icon: Award } },
      { id: 'student-learning-support', path: '/student/learning-support', workspace: 'student', element: StudentLearningSupport, meta: { title: 'Learning Support', icon: BookOpen } },
      { id: 'student-notifications', path: '/student/notifications', workspace: 'student', element: StudentNotifications, meta: { title: 'Notifications', icon: Bell } },
      { id: 'student-profile', path: '/student/profile', workspace: 'student', element: StudentProfile, meta: { title: 'Profile', icon: Settings } },
    ],
  },

  // ================== TEACHER ==================
  {
    id: 'teacher-root',
    path: '/teacher',
    workspace: 'teacher',
    element: TeacherWorkspace,
    guards: [{ kind: 'maintenance' }, { kind: 'auth' }, { kind: 'session' }, { kind: 'role', allow: ['TEACHER', 'ADMIN'] }],
    meta: { title: 'Teacher' },
    children: [
      { id: 'teacher-dashboard', path: '/teacher/dashboard', workspace: 'teacher', element: TeacherDashboard, meta: { title: 'Dashboard', icon: Home } },
      { id: 'teacher-sessions', path: '/teacher/sessions', workspace: 'teacher', element: TeacherSessions, meta: { title: 'Sessions', icon: Calendar } },
      { id: 'teacher-session-detail', path: '/teacher/sessions/:sessionId', workspace: 'teacher', element: TeacherSessionDetail, meta: { title: 'Session', icon: Calendar } },
      { id: 'teacher-analytics', path: '/teacher/analytics', workspace: 'teacher', element: TeacherAnalytics, meta: { title: 'Analytics', icon: BarChart3 } },
      { id: 'teacher-students', path: '/teacher/students', workspace: 'teacher', element: TeacherStudents, meta: { title: 'Students', icon: Users } },
      { id: 'teacher-question-generation', path: '/teacher/question-generation', workspace: 'teacher', element: TeacherQuestionGeneration, meta: { title: 'Question Generation', icon: ClipboardList } },
      { id: 'teacher-transcript', path: '/teacher/transcript', workspace: 'teacher', element: TeacherTranscript, meta: { title: 'Transcript', icon: FileText } },
      { id: 'teacher-live-monitoring', path: '/teacher/live-monitoring', workspace: 'teacher', element: TeacherLiveMonitoring, meta: { title: 'Live Monitoring', icon: Activity } },
      { id: 'teacher-interventions', path: '/teacher/interventions', workspace: 'teacher', element: TeacherInterventions, meta: { title: 'Interventions', icon: Send } },
      {
        id: 'teacher-resources',
        path: '/teacher/resources',
        workspace: 'teacher',
        element: TeacherResources,
        meta: { title: 'Resources', icon: Library },
        children: [
          { id: 'teacher-resources-history', path: '/teacher/resources/history', workspace: 'teacher', element: TeacherResourcesHistory, meta: { title: 'Resources History', icon: History } },
        ],
      },
      { id: 'teacher-notifications', path: '/teacher/notifications', workspace: 'teacher', element: TeacherNotifications, meta: { title: 'Notifications', icon: Bell } },
    ],
  },

  // ================== ADMIN ==================
  {
    id: 'admin-root',
    path: '/admin',
    workspace: 'admin',
    element: AdminWorkspace,
    guards: [{ kind: 'maintenance' }, { kind: 'auth' }, { kind: 'session' }, { kind: 'role', allow: ['ADMIN'] }],
    meta: { title: 'Admin' },
    children: [
      { id: 'admin-dashboard', path: '/admin/dashboard', workspace: 'admin', element: AdminDashboard, meta: { title: 'Dashboard', icon: Home } },
      { id: 'admin-review-queue', path: '/admin/review-queue', workspace: 'admin', element: AdminReviewQueue, meta: { title: 'Review Queue', icon: ClipboardList } },
      { id: 'admin-review-detail', path: '/admin/review-queue/:reviewId', workspace: 'admin', element: AdminReviewDetail, meta: { title: 'Review', icon: ClipboardList } },
      { id: 'admin-question-editor', path: '/admin/question-editor', workspace: 'admin', element: AdminQuestionEditor, meta: { title: 'Question Editor', icon: FileText } },
      { id: 'admin-publish', path: '/admin/publish', workspace: 'admin', element: AdminPublish, meta: { title: 'Publish Quiz', icon: Send } },
      { id: 'admin-live-control', path: '/admin/live-control', workspace: 'admin', element: AdminLiveControl, meta: { title: 'Live Quiz Control', icon: Activity } },
      { id: 'admin-question-library', path: '/admin/question-library', workspace: 'admin', element: AdminQuestionLibrary, meta: { title: 'Question Library', icon: Library } },
      { id: 'admin-evaluation-profiles', path: '/admin/evaluation-profiles', workspace: 'admin', element: AdminEvaluationProfiles, meta: { title: 'Evaluation Profiles', icon: BookOpen } },
      { id: 'admin-notifications', path: '/admin/notifications', workspace: 'admin', element: AdminNotifications, meta: { title: 'Notifications', icon: Bell } },
    ],
  },

  // ================== SHARED ==================
  {
    id: 'settings',
    path: '/settings',
    workspace: 'shared',
    element: SettingsPage,
    guards: [{ kind: 'maintenance' }, { kind: 'auth' }],
    meta: { title: 'Settings', icon: Settings },
    inline: true,
  },
  {
    id: 'help',
    path: '/help',
    workspace: 'shared',
    element: HelpPage,
    guards: [{ kind: 'auth' }],
    meta: { title: 'Help & Docs', icon: BookOpen },
    inline: true,
  },
];

export default routeRegistry;