export type Permission =
  | 'session:view'
  | 'session:create'
  | 'session:end'
  | 'session:participate'
  | 'analytics:view'
  | 'analytics:export'
  | 'question:view'
  | 'question:create'
  | 'question:edit'
  | 'question:delete'
  | 'question:approve'
  | 'report:view'
  | 'report:export'
  | 'notification:view'
  | 'notification:manage'
  | 'student:view'
  | 'student:manage'
  | 'user:view'
  | 'user:manage'
  | 'workspace:access';

export type PermissionCategory =
  | 'session'
  | 'analytics'
  | 'question'
  | 'report'
  | 'notification'
  | 'student'
  | 'user'
  | 'workspace';

export interface PermissionRegistryEntry {
  id: Permission;
  label: string;
  description: string;
  category: PermissionCategory;
  dependencies?: Permission[];
}

export const ALL_PERMISSIONS: readonly PermissionRegistryEntry[] = [
  { id: 'session:view', label: 'View sessions', description: 'View session list and details', category: 'session' },
  { id: 'session:create', label: 'Start sessions', description: 'Create and start new sessions', category: 'session' },
  { id: 'session:end', label: 'End sessions', description: 'End active sessions', category: 'session' },
  { id: 'session:participate', label: 'Participate', description: 'Join and participate in sessions', category: 'session' },
  { id: 'analytics:view', label: 'View analytics', description: 'View analytics dashboards and charts', category: 'analytics' },
  { id: 'analytics:export', label: 'Export analytics', description: 'Export analytics data', category: 'analytics' },
  { id: 'question:view', label: 'View questions', description: 'View question library', category: 'question' },
  { id: 'question:create', label: 'Create questions', description: 'Create new questions', category: 'question' },
  { id: 'question:edit', label: 'Edit questions', description: 'Edit existing questions', category: 'question' },
  { id: 'question:delete', label: 'Delete questions', description: 'Delete questions', category: 'question' },
  { id: 'question:approve', label: 'Approve questions', description: 'Approve or reject pending questions', category: 'question' },
  { id: 'report:view', label: 'View reports', description: 'View reports and exports', category: 'report' },
  { id: 'report:export', label: 'Export reports', description: 'Export reports as CSV/PDF', category: 'report' },
  { id: 'notification:view', label: 'View notifications', description: 'View notification history', category: 'notification' },
  { id: 'notification:manage', label: 'Manage notifications', description: 'Configure notification preferences', category: 'notification' },
  { id: 'student:view', label: 'View students', description: 'View student list and profiles', category: 'student' },
  { id: 'student:manage', label: 'Manage students', description: 'Manage student accounts', category: 'student' },
  { id: 'user:view', label: 'View users', description: 'View user list and profiles', category: 'user' },
  { id: 'user:manage', label: 'Manage users', description: 'Manage user accounts and roles', category: 'user' },
  { id: 'workspace:access', label: 'Access workspace', description: 'Access the platform workspace', category: 'workspace' },
];
