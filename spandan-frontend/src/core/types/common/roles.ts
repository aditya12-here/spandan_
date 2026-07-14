export type SpandanRole = 'student' | 'teacher' | 'admin';

export type RoleUnion = SpandanRole;

export interface RoleInfo {
  role: SpandanRole;
  label: string;
  description: string;
}
