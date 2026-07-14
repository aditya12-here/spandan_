/**
 * Layout Store — global UI state for layout chrome.
 *
 * Decision D-7. Sidebar collapse, context panel visibility, and overlay
 * triggers live here. No business data — that's server state in
 * TanStack Query.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { namespacedKey } from '../persistence/namespace';
import { runMigration } from '../persistence/migration';
import { pickKeys } from '../persistence/partialize';

interface LayoutState {
  sidebarCollapsed: boolean;
  contextPanelOpen: boolean;
  globalSearchOpen: boolean;
  commandPaletteOpen: boolean;
}

interface LayoutActions {
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setContextPanelOpen: (open: boolean) => void;
  setGlobalSearchOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  reset: () => void;
}

const STORAGE_KEY = namespacedKey('layout', 1);
const PERSIST_VERSION = 1;

const initialState: LayoutState = {
  sidebarCollapsed: false,
  contextPanelOpen: false,
  globalSearchOpen: false,
  commandPaletteOpen: false,
};

export const useLayoutStore = create<LayoutState & LayoutActions>()(
  persist(
    (set) => ({
      ...initialState,
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setContextPanelOpen: (contextPanelOpen) => set({ contextPanelOpen }),
      setGlobalSearchOpen: (globalSearchOpen) => set({ globalSearchOpen }),
      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
      reset: () => set(initialState),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: PERSIST_VERSION,
      // Only persist the user's UI preferences, not transient overlay state.
      partialize: pickKeys(['sidebarCollapsed', 'contextPanelOpen'] as const),
      migrate: (persistedState, version) =>
        runMigration(persistedState, PERSIST_VERSION, initialState, undefined, version),
    },
  ),
);