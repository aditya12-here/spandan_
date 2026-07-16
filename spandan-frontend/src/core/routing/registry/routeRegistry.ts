import { lazy } from 'react';
import { Home, BarChart3, Calendar, Users, FileText, ClipboardList, Send, Activity, Award, BookOpen, Bell, Settings, Library, History } from 'lucide-react';
import type { RouteNode } from './types';

/**
 * routeRegistry â€” central route tree.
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
const StudentHome = lazy(() => import('@/modules/student-home/StudentHome').then((m) => ({ default: m.StudentHome })));
const StudentLiveSession = lazy(() => import('@/modules/student-live-session/StudentLiveSession').then((m) => ({ default: m.StudentLiveSession })));
const StudentAnalytics = lazy(() => import('@/modules/student-analytics/StudentAnalytics').then((m) => ({ default: m.StudentAnalytics })));
const StudentLeaderboard = lazy(() => import('@/modules/student-leaderboard/StudentLeaderboard').then((m) => ({ default: m.StudentLeaderboard })));
const StudentLearningSupport = lazy(() => import('@/modules/student-learning-support/StudentLearningSupport').then((m) => ({ default: m.StudentLearningSupport })));
const StudentNotifications = lazy(() => import('@/modules/student-notifications/StudentNotifications').then((m) => ({ default: m.StudentNotifications })));
const StudentProfile = lazy(() => import('@/modules/student-profile/StudentProfile').then((m) => ({ default: m.StudentProfile })));

// Teacher feature pages
const TeacherDashboard = lazy(() => import('@/modules/teacher-dashboard/TeacherDashboard').then((m) => ({ default: m.TeacherDashboard })));
const TeacherSessions = lazy(() => import('@/modules/teacher-sessions/TeacherSessions').then((m) => ({ default: m.TeacherSessions })));
const TeacherSessionDetail = lazy(() => import('@/modules/teacher-sessions/TeacherSessionDetail').then((m) => ({ default: m.TeacherSessionDetail })));
const TeacherAnalytics = lazy(() => import('@/modules/teacher-analytics/TeacherAnalytics').then((m) => ({ default: m.TeacherAnalytics })));
const TeacherStudents = lazy(() => import('@/modules/teacher-students/TeacherStudents').then((m) => ({ default: m.TeacherStudents })));
const TeacherStudentDetail = lazy(() => import('@/modules/teacher-students/TeacherStudentDetail').then((m) => ({ default: m.TeacherStudentDetail })));
const TeacherQuestionGeneration = lazy(() => import('@/modules/teacher-question-generation/TeacherQuestionGeneration').then((m) => ({ default: m.TeacherQuestionGeneration })));
const TeacherTranscript = lazy(() => import('@/modules/teacher-transcript/TeacherTranscript').then((m) => ({ default: m.TeacherTranscript })));
const TeacherLiveMonitoring = lazy(() => import('@/modules/teacher-live-monitoring/TeacherLiveMonitoring').then((m) => ({ default: m.TeacherLiveMonitoring })));
const TeacherLiveMonitoringSession = lazy(() => import('@/modules/teacher-live-monitoring/TeacherLiveMonitoring').then((m) => ({ default: m.TeacherLiveMonitoring })));
const TeacherInterventions = lazy(() => import('@/modules/teacher-interventions/TeacherInterventions').then((m) => ({ default: m.TeacherInterventions })));
const TeacherResources = lazy(() => import('@/modules/teacher-resources/TeacherResources').then((m) => ({ default: m.TeacherResources })));
const TeacherResourcesHistory = lazy(() => import('@/modules/teacher-resources/TeacherResourcesHistory').then((m) => ({ default: m.TeacherResourcesHistory })));
const TeacherHistory = lazy(() => import('@/modules/teacher-history/TeacherHistory').then((m) => ({ default: m.TeacherHistory })));
const TeacherEvaluationProfiles = lazy(() => import('@/modules/evaluation-profiles/EvaluationProfiles').then((m) => ({ default: m.EvaluationProfiles })));
const TeacherNotifications = lazy(() => import('@/modules/teacher-notifications/TeacherNotifications').then((m) => ({ default: m.TeacherNotifications })));

// Admin feature pages
const AdminDashboard = lazy(() => import('@/modules/admin-dashboard/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const AdminQuestionEditor = lazy(() => import('@/modules/admin/pages/QuestionEditor').then((m) => ({ default: m.AdminQuestionEditor })));
const AdminPublish = lazy(() => import('@/modules/publish-quiz/PublishWizard').then((m) => ({ default: m.PublishWizard })));
const AdminLiveControl = lazy(() => import('@/modules/live-control/LiveControl').then((m) => ({ default: m.LiveControl })));
const AdminQuestionLibrary = lazy(() => import('@/modules/admin/pages/QuestionLibrary').then((m) => ({ default: m.AdminQuestionLibrary })));
const QuestionLibrary = lazy(() => import('@/modules/question-library/QuestionLibrary').then((m) => ({ default: m.QuestionLibrary })));
const AdminEvaluationProfiles = lazy(() => import('@/modules/evaluation-profiles/EvaluationProfiles').then((m) => ({ default: m.EvaluationProfiles })));
const AdminNotifications = lazy(() => import('@/modules/admin/pages/Notifications').then((m) => ({ default: m.AdminNotifications })));

// Teacher question-editor (new module â€” shared component)
const TeacherQuestionEditor = lazy(() => import('@/modules/question-editor/QuestionEditor').then((m) => ({ default: m.QuestionEditor })));

// Teacher publish-quiz (Module 46)
const TeacherPublish = lazy(() => import('@/modules/publish-quiz/PublishWizard').then((m) => ({ default: m.PublishWizard })));

// Teacher question-library (Module 48)
const TeacherQuestionLibrary = lazy(() => import('@/modules/question-library/QuestionLibrary').then((m) => ({ default: m.QuestionLibrary })));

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
      { id: 'teacher-student-detail', path: '/teacher/students/:studentId', workspace: 'teacher', element: TeacherStudentDetail, meta: { title: 'Student', icon: Users } },
      { id: 'teacher-question-generation', path: '/teacher/question-generation', workspace: 'teacher', element: TeacherQuestionGeneration, meta: { title: 'Question Generation', icon: ClipboardList } },
      { id: 'teacher-transcript', path: '/teacher/transcript', workspace: 'teacher', element: TeacherTranscript, meta: { title: 'Transcript', icon: FileText } },
      {
        id: 'teacher-live-monitoring',
        path: '/teacher/live-monitoring',
        workspace: 'teacher',
        element: TeacherLiveMonitoring,
        meta: { title: 'Live Monitoring', icon: Activity },
        children: [
          { id: 'teacher-live-monitoring-session', path: '/teacher/live-monitoring/:sessionId', workspace: 'teacher', element: TeacherLiveMonitoringSession, meta: { title: 'Live Monitoring', icon: Activity } },
        ],
      },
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
      { id: 'teacher-question-editor', path: '/teacher/question-editor', workspace: 'teacher', element: TeacherQuestionEditor, meta: { title: 'Question Editor', icon: FileText } },
      { id: 'teacher-question-library', path: '/teacher/question-library', workspace: 'teacher', element: QuestionLibrary, meta: { title: 'Question Library', icon: Library } },
      { id: 'teacher-publish', path: '/teacher/publish', workspace: 'teacher', element: TeacherPublish, meta: { title: 'Publish Quiz', icon: Send } },
      { id: 'teacher-history', path: '/teacher/history', workspace: 'teacher', element: TeacherHistory, meta: { title: 'History', icon: History } },
      { id: 'teacher-notifications', path: '/teacher/notifications', workspace: 'teacher', element: TeacherNotifications, meta: { title: 'Notifications', icon: Bell } },
      { id: 'teacher-evaluation-profiles', path: '/teacher/evaluation-profiles', workspace: 'teacher', element: TeacherEvaluationProfiles, meta: { title: 'Evaluation Profiles', icon: BookOpen } },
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