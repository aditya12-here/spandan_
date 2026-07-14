/**
 * useResetAllStores — single source of "what does logout clear?".
 *
 * Decision D-19. Used by `useLogoutMutation` and tests.
 */

import { useAuthStore } from '../stores/authStore';
import { useLayoutStore } from '../stores/layoutStore';
import { useWebSocketStore } from '../stores/websocketStore';
import { useThemeStore } from '../stores/themeStore';
import { useUiStore } from '../stores/uiStore';
import { clearAllPersistedState } from '../persistence/namespace';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Reset every global store to its initial state and clear all persisted
 * Spandan-namespaced keys. Also drops the TanStack Query cache.
 */
export function useResetAllStores() {
  const qc = useQueryClient();
  return () => {
    // Clear all global UI stores
    useAuthStore.getState().clear();
    useLayoutStore.getState().reset();
    useWebSocketStore.getState().reset();
    useThemeStore.getState().reset();
    useUiStore.getState().clearToasts();
    useUiStore.getState().closeAllModals();

    // Drop server cache
    qc.clear();

    // Wipe all persisted state
    clearAllPersistedState();
  };
}