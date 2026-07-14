import type { SpandanRole } from '../common/roles';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: SpandanRole;
  avatarUrl?: string;
  isActive: boolean;
}

export interface UserProfile extends AuthUser {
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  language: string;
  timezone: string;
}
