/**
 * Unit tests for useResetAllStores.
 *
 * Verifies that calling the returned function clears every global store
 * and wipes persisted state.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { useAuthStore } from '../stores/authStore';
import { useLayoutStore } from '../stores/layoutStore';
import { useWebSocketStore } from '../stores/websocketStore';
import { useUiStore } from '../stores/uiStore';
import { useResetAllStores } from '../hooks/useResetAllStores';

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  );
  return { qc, Wrapper };
}

describe('useResetAllStores', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('clears every global store', () => {
    useAuthStore.setState({
      accessToken: 't',
      refreshToken: 'r',
      user: {
        userId: 'u1',
        email: 'u@e.com',
        fullName: 'U',
        role: 'STUDENT',
        accessTokenExpiresAt: null,
        refreshTokenExpiresAt: null,
      },
      lastEmail: 'u@e.com',
      rememberMe: true,
    });
    useLayoutStore.setState({
      sidebarCollapsed: true,
      contextPanelOpen: true,
      globalSearchOpen: true,
      commandPaletteOpen: true,
    });
    useWebSocketStore.setState({
      connection: 'connected',
      reconnect: { attempts: 1, nextAttemptAt: null, lastError: new Error('x') },
      lastFrameAt: 1234,
    });
    useUiStore.getState().pushToast({ kind: 'info', title: 'hi' });

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useResetAllStores(), { wrapper: Wrapper });
    result.current();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useLayoutStore.getState().sidebarCollapsed).toBe(false);
    expect(useLayoutStore.getState().contextPanelOpen).toBe(false);
    expect(useWebSocketStore.getState().connection).toBe('idle');
    expect(useUiStore.getState().toasts).toEqual([]);
  });

  it('wipes Spandan-namespaced localStorage entries', () => {
    localStorage.setItem('spandan:auth', '{"x":1}');
    localStorage.setItem('spandan:layout', '{"y":2}');
    localStorage.setItem('other:keep', 'value');

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useResetAllStores(), { wrapper: Wrapper });
    result.current();

    expect(localStorage.getItem('spandan:auth')).toBeNull();
    expect(localStorage.getItem('spandan:layout')).toBeNull();
    expect(localStorage.getItem('other:keep')).toBe('value');
  });
});