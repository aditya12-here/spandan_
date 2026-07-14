/**
 * composeTestProviders — helper for tests.
 *
 * Decision D-18. Stacks the real providers with test overrides so tests
 * can mount components against the production provider tree without
 * opening real WebSocket connections, hydrating themes from real DOM, etc.
 */

import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/core/design-system/foundation/ThemeProvider';
import { ErrorBoundaryProvider } from './errorBoundaryProvider';
import { SuspenseProvider } from './suspenseProvider';
import { AppConfigProvider, type AppConfig } from './appConfigProvider';
import { AccessibilityProvider } from './accessibilityProvider';
import { NotificationProvider } from './notificationProvider';
import { useWebSocketStore } from '@/core/state/stores/websocketStore';
import { useLayoutStore } from '@/core/state/stores/layoutStore';
import { useAuthStore } from '@/core/state/stores/authStore';
import { useThemeStore } from '@/core/state/stores/themeStore';
import { useUiStore } from '@/core/state/stores/uiStore';
import { useA11yStore } from '@/core/state/stores/a11yStore';
import { clearAllPersistedState } from '@/core/state/persistence/namespace';
import type { AuthUser, SpandanRole } from '@/core/state/stores/authStore';

export interface TestProvidersOptions {
  /** Override the app config. */
  config?: Partial<AppConfig>;
  /** Initial auth user. */
  user?: AuthUser | null;
  /** QueryClient to inject (one is created per test if not provided). */
  queryClient?: QueryClient;
  /** Disable WS reconnection attempts during the test. */
  disableRealtime?: boolean;
}

/** Reset every global store + persisted state to defaults. */
export function resetGlobalStateForTest(): void {
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
    lastEmail: null,
    rememberMe: false,
  });
  useLayoutStore.setState({
    sidebarCollapsed: false,
    contextPanelOpen: false,
    globalSearchOpen: false,
    commandPaletteOpen: false,
  });
  useWebSocketStore.setState({
    connection: 'idle',
    reconnect: { attempts: 0, nextAttemptAt: null, lastError: null },
    lastFrameAt: 0,
  });
  useThemeStore.setState({ mode: 'system', resolved: 'light' });
  useUiStore.setState({ toasts: [], modals: [] });
  useA11yStore.setState({
    osReducedMotion: false,
    osContrast: 'none',
    osColorScheme: 'light',
    motionOverride: null,
    contrastOverride: null,
    prefersReducedMotion: false,
    prefersHighContrast: false,
  });
  clearAllPersistedState();
}

export function composeTestProviders(
  ui: ReactNode,
  options: TestProvidersOptions = {},
): ReactNode {
  const qc =
    options.queryClient ??
    new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

  if (options.user !== undefined) {
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: options.user,
      lastEmail: null,
      rememberMe: false,
    });
  }

  return (
    <ErrorBoundaryProvider>
      <SuspenseProvider>
        <ThemeProvider>
          <AppConfigProvider override={options.config}>
            <QueryClientProvider client={qc}>
              <AccessibilityProvider>
                <MemoryRouter>
                  <NotificationProvider>{ui}</NotificationProvider>
                </MemoryRouter>
              </AccessibilityProvider>
            </QueryClientProvider>
          </AppConfigProvider>
        </ThemeProvider>
      </SuspenseProvider>
    </ErrorBoundaryProvider>
  );
}

// Re-export the role enum for convenience.
export type { SpandanRole };