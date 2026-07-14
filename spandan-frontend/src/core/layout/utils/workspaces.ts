import {
  Home,
  BarChart3,
  Users,
  FileText,
  Bell,
  Settings,
  ClipboardList,
  Calendar,
  BookOpen,
  Library,
  Send,
  Activity,
  Award,
  type LucideIcon,
} from 'lucide-react';
import type { SpandanRole } from '@/modules/authentication/store';

export interface WorkspaceNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

/**
 * WORKSPACE_LANDING — route per role when they hit `/`.
 */
export const WORKSPACE_LANDING: Record<SpandanRole, string> = {
  STUDENT: '/student/home',
  TEACHER: '/teacher/dashboard',
  ADMIN: '/admin/dashboard',
};

/**
 * WORKSPACE_NAV_LISTS — sidebar nav per role.
 *
 * Single source of truth for the role-specific sidebar. The `Sidebar`
 * component reads from here based on the current user's role.
 */
export const WORKSPACE_NAV_LISTS: Record<SpandanRole, WorkspaceNavItem[]> = {
  STUDENT: [
    { to: '/student/home', label: 'Home', icon: Home, end: true },
    { to: '/student/live-session', label: 'Live Session', icon: Activity },
    { to: '/student/analytics', label: 'My Analytics', icon: BarChart3 },
    { to: '/student/leaderboard', label: 'Leaderboard', icon: Award },
    { to: '/student/learning-support', label: 'Learning Support', icon: BookOpen },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
    { to: '/student/profile', label: 'Profile', icon: Settings },
  ],
  TEACHER: [
    { to: '/teacher/dashboard', label: 'Dashboard', icon: Home, end: true },
    { to: '/teacher/sessions', label: 'Sessions', icon: Calendar },
    { to: '/teacher/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/teacher/students', label: 'Students', icon: Users },
    { to: '/teacher/question-generation', label: 'Question Generation', icon: ClipboardList },
    { to: '/teacher/transcript', label: 'Transcript', icon: FileText },
    { to: '/teacher/live-monitoring', label: 'Live Monitoring', icon: Activity },
    { to: '/teacher/interventions', label: 'Interventions', icon: Send },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: Home, end: true },
    { to: '/admin/review-queue', label: 'Review Queue', icon: ClipboardList },
    { to: '/admin/question-editor', label: 'Question Editor', icon: FileText },
    { to: '/admin/publish', label: 'Publish Quiz', icon: Send },
    { to: '/admin/live-control', label: 'Live Quiz Control', icon: Activity },
    { to: '/admin/question-library', label: 'Question Library', icon: Library },
    { to: '/admin/evaluation-profiles', label: 'Evaluation Profiles', icon: BookOpen },
  ],
};