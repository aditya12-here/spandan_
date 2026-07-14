/**
 * Public API for the Frontend State Management layer (core/state).
 *
 * Three-bucket model: server (TanStack Query) / global UI (Zustand) / local (React).
 */

// Persistence + hydration helpers
export { PERSIST_NAMESPACE, namespacedKey, DEFAULT_VERSION, hasAnyPersistedState, clearAllPersistedState } from './persistence/namespace';
export { runMigration, makeMigration } from './persistence/migration';
export { partializeAll, pickKeys, dropKeys } from './persistence/partialize';
export { useHasHydrated } from './hydration/useHasHydrated';

// Errors
export { ApiError, normalizeApiError, apiErrorMessage } from '@/core/api/errors';
export { toStoreError, isStoreNetworkError, isStoreRateLimited } from './errors/storeError';
export type { StoreError } from './errors/storeError';

// Query client
export { queryClient } from './queryClient';
export { queryKeys, pageKey, cursorKey, invalidateAll } from './queryKeys';
export type { PageOf } from './queryKeys';

// Stores
export { useAuthStore, useCurrentUser, useCurrentRole, useIsAuthenticated } from './hooks/useAuth';
export type { AuthUser, SpandanRole } from './stores/authStore';
export { useLayoutStore } from './stores/layoutStore';
export { useThemeStore } from './stores/themeStore';
export type { ThemeMode, ResolvedTheme } from './stores/themeStore';
export { useWebSocketStore } from './stores/websocketStore';
export type { ConnectionState } from './stores/websocketStore';
export { useUiStore, getUiState } from './stores/uiStore';
export type { Toast, ToastKind, Modal, UiState } from './stores/uiStore';

// Hooks
export { useOptimisticMutation } from './hooks/useOptimisticMutation';
export type { UseOptimisticMutationOptions } from './hooks/useOptimisticMutation';
export { useResetAllStores } from './hooks/useResetAllStores';
export { useFocusRoute } from './hooks/useFocusRoute';