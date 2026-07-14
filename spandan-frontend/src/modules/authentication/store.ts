/**
 * Back-compat shim — `useAuthStore` was previously in
 * `modules/authentication/store.ts`. It now lives in
 * `core/state/stores/authStore.ts`. This re-export keeps existing imports
 * working during the migration. New code should import from
 * `core/state`.
 */

export { useAuthStore } from '@/core/state/stores/authStore';
export type { AuthUser, SpandanRole } from '@/core/state/stores/authStore';