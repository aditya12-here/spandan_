/**
 * Unit tests for the layout store.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useLayoutStore } from '../stores/layoutStore';

describe('layout store', () => {
  beforeEach(() => {
    localStorage.clear();
    useLayoutStore.setState({
      sidebarCollapsed: false,
      contextPanelOpen: false,
      globalSearchOpen: false,
      commandPaletteOpen: false,
      toggleSidebar: useLayoutStore.getState().toggleSidebar,
      setSidebarCollapsed: useLayoutStore.getState().setSidebarCollapsed,
      setContextPanelOpen: useLayoutStore.getState().setContextPanelOpen,
      setGlobalSearchOpen: useLayoutStore.getState().setGlobalSearchOpen,
      setCommandPaletteOpen: useLayoutStore.getState().setCommandPaletteOpen,
      reset: useLayoutStore.getState().reset,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('toggleSidebar flips the boolean', () => {
    useLayoutStore.getState().toggleSidebar();
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(true);
    useLayoutStore.getState().toggleSidebar();
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(false);
  });

  it('setContextPanelOpen sets the value', () => {
    useLayoutStore.getState().setContextPanelOpen(true);
    expect(useLayoutStore.getState().contextPanelOpen).toBe(true);
  });

  it('reset() restores defaults', () => {
    useLayoutStore.getState().setContextPanelOpen(true);
    useLayoutStore.getState().setGlobalSearchOpen(true);
    useLayoutStore.getState().reset();
    expect(useLayoutStore.getState().contextPanelOpen).toBe(false);
    expect(useLayoutStore.getState().globalSearchOpen).toBe(false);
  });
});