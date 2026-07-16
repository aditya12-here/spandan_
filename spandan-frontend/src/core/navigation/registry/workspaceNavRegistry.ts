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
  History,
  HelpCircle,
} from 'lucide-react';
import type { WorkspaceNav } from './navTypes';
import type { SpandanRole } from '@/modules/authentication/store';

const STUDENT: WorkspaceNav = {
  role: 'STUDENT',
  groups: [
    {
      id: 'student-main',
      title: 'Learn',
      defaultOpen: true,
      items: [
        { id: 'student-home', label: 'Home', to: '/student/home', icon: Home, end: true },
        { id: 'student-live', label: 'Live Session', to: '/student/live-session', icon: Activity, keywords: ['quiz', 'answer'] },
        { id: 'student-analytics', label: 'My Analytics', to: '/student/analytics', icon: BarChart3, keywords: ['performance', 'score'] },
        { id: 'student-leaderboard', label: 'Leaderboard', to: '/student/leaderboard', icon: Award, keywords: ['ranking', 'top'] },
        { id: 'student-learning-support', label: 'Learning Support', to: '/student/learning-support', icon: BookOpen, keywords: ['help', 'intervention'] },
      ],
    },
    {
      id: 'student-account',
      title: 'Account',
      items: [
        { id: 'student-notifications', label: 'Notifications', to: '/student/notifications', icon: Bell },
        { id: 'student-profile', label: 'Profile', to: '/student/profile', icon: Settings },
      ],
    },
  ],
};

const TEACHER: WorkspaceNav = {
  role: 'TEACHER',
  groups: [
    {
      id: 'teacher-main',
      title: 'Teach',
      defaultOpen: true,
      items: [
        { id: 'teacher-dashboard', label: 'Dashboard', to: '/teacher/dashboard', icon: Home, end: true },
        { id: 'teacher-sessions', label: 'Sessions', to: '/teacher/sessions', icon: Calendar, keywords: ['class'] },
        { id: 'teacher-live-monitoring', label: 'Live Monitoring', to: '/teacher/live-monitoring', icon: Activity, keywords: ['observe', 'now'] },
      ],
    },
    {
      id: 'teacher-classroom',
      title: 'Classroom',
      items: [
        { id: 'teacher-students', label: 'Students', to: '/teacher/students', icon: Users },
        { id: 'teacher-analytics', label: 'Analytics', to: '/teacher/analytics', icon: BarChart3, keywords: ['performance', 'engagement'] },
        { id: 'teacher-question-generation', label: 'Question Generation', to: '/teacher/question-generation', icon: ClipboardList, keywords: ['ai', 'create'] },
        { id: 'teacher-question-library', label: 'Question Library', to: '/teacher/question-library', icon: Library, keywords: ['browse', 'reuse', 'published'] },
        { id: 'teacher-question-editor', label: 'Question Editor', to: '/teacher/question-editor', icon: FileText, keywords: ['author', 'create', 'manual'] },
        { id: 'teacher-publish', label: 'Publish Quiz', to: '/teacher/publish', icon: Send, keywords: ['publish', 'quiz', 'session'] },
        { id: 'teacher-transcript', label: 'Transcript', to: '/teacher/transcript', icon: FileText },
        { id: 'teacher-history', label: 'History', to: '/teacher/history', icon: History, keywords: ['timeline', 'past'] },
        { id: 'teacher-interventions', label: 'Interventions', to: '/teacher/interventions', icon: Send, keywords: ['recommendation', 'action'] },
        { id: 'teacher-evaluation-profiles', label: 'Evaluation Profiles', to: '/teacher/evaluation-profiles', icon: BookOpen, keywords: ['rubric', 'weight', 'grading'] },
        {
          id: 'teacher-resources',
          label: 'Resources',
          to: '/teacher/resources',
          icon: Library,
          children: [
            { id: 'teacher-resources-history', label: 'History', to: '/teacher/resources/history', icon: History },
          ],
        },
        { id: 'teacher-notifications', label: 'Notifications', to: '/teacher/notifications', icon: Bell },
      ],
    },
  ],
};

const ADMIN: WorkspaceNav = {
  role: 'ADMIN',
  groups: [
    {
      id: 'admin-main',
      title: 'Administer',
      defaultOpen: true,
      items: [
        { id: 'admin-dashboard', label: 'Dashboard', to: '/admin/dashboard', icon: Home, end: true },
        { id: 'admin-question-editor', label: 'Question Editor', to: '/admin/question-editor', icon: FileText, keywords: ['author'] },
        { id: 'admin-publish', label: 'Publish Quiz', to: '/admin/publish', icon: Send },
        { id: 'admin-live-control', label: 'Live Quiz Control', to: '/admin/live-control', icon: Activity },
      ],
    },
    {
      id: 'admin-library',
      title: 'Library',
      items: [
        { id: 'admin-question-library', label: 'Question Library', to: '/admin/question-library', icon: Library },
        { id: 'admin-evaluation-profiles', label: 'Evaluation Profiles', to: '/admin/evaluation-profiles', icon: BookOpen },
        { id: 'admin-notifications', label: 'Notifications', to: '/admin/notifications', icon: Bell },
      ],
    },
  ],
};

const UTILITY_ITEMS = [
  { id: 'help', label: 'Help & Docs', to: '/help', icon: HelpCircle },
  { id: 'settings', label: 'Settings', to: '/settings', icon: Settings },
];

const WORKSPACES: Record<SpandanRole, WorkspaceNav> = {
  STUDENT,
  TEACHER,
  ADMIN,
};

export const workspaceNavRegistry: Record<SpandanRole, WorkspaceNav> = WORKSPACES;

export function flattenAllNavItems(): Array<{ role: SpandanRole; item: import('./navTypes').NavItem }> {
  const out: Array<{ role: SpandanRole; item: import('./navTypes').NavItem }> = [];
  for (const ws of Object.values(WORKSPACES)) {
    for (const group of ws.groups) {
      for (const item of group.items) {
        out.push({ role: ws.role, item });
        if (item.children) {
          for (const child of item.children) {
            out.push({ role: ws.role, item: child });
          }
        }
      }
    }
  }
  return out;
}

export function flattenRoleNav(role: SpandanRole): import('./navTypes').NavItem[] {
  const ws = WORKSPACES[role];
  const out: import('./navTypes').NavItem[] = [];
  for (const group of ws.groups) {
    for (const item of group.items) {
      out.push(item);
      if (item.children) for (const c of item.children) out.push(c);
    }
  }
  return out;
}

export function findNavItemByPath(path: string): { role: SpandanRole; item: import('./navTypes').NavItem } | null {
  for (const [role, ws] of Object.entries(WORKSPACES)) {
    for (const group of ws.groups) {
      for (const item of group.items) {
        if (item.to === path) return { role: role as SpandanRole, item };
        if (item.children) {
          for (const c of item.children) {
            if (c.to === path) return { role: role as SpandanRole, item: c };
          }
        }
      }
    }
  }
  return null;
}

export const UTILITY_NAV_ITEMS = UTILITY_ITEMS;
export type UtilityItem = (typeof UTILITY_ITEMS)[number];