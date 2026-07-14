// Auth API public surface.
// Refactor target: existing imports from '@/modules/authentication/api'
// should be migrated to the new shape.

export { authService } from './authService';
export type { AuthService } from './authService';
export { useProfile } from './queries';
export { useLoginMutation, useLogoutMutation } from './mutations';