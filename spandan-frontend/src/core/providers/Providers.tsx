/**
 * Providers — the cross-cutting provider tree. THE ONLY FILE THAT NESTS.
 *
 * Order (outermost-to-innermost):
 *   1. ErrorBoundaryProvider   — last-line-of-defense render error catch
 *   2. SuspenseProvider        — top-level skeleton on first paint
 *   3. ThemeProvider           — reads useThemeStore; writes data-theme attr
 *   4. LocalizationProvider    — i18next init, locale store, html lang/dir
 *   5. AppConfigProvider       — one-time read of import.meta.env
 *   6. QueryClientProvider     — TanStack Query cache + lifecycle
 *   7. AccessibilityProvider   — reads prefers-* media queries once
 *   8. BrowserRouter          — React Router v6 (memory router in tests)
 *   9. RealtimeProvider       — boots WS on auth, tears down on logout
 *  10. NotificationProvider    — mounts the toast viewport
 *
 * Modules never add providers to this tree. They consume the providers'
 * hooks (`useAppConfig`, `useTheme`, `useStompTopic`, `useTranslate`, etc.) instead.
 */

import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/core/state/queryClient';
import { ThemeProvider } from '@/core/design-system/foundation/ThemeProvider';
import { LocalizationProvider } from '@/common/localization';
import { RealtimeProvider } from '@/core/websocket';
import { ErrorBoundaryProvider } from './errorBoundaryProvider';
import { SuspenseProvider } from './suspenseProvider';
import { AppConfigProvider } from './appConfigProvider';
import { AccessibilityProvider } from './accessibilityProvider';
import { NotificationProvider } from './notificationProvider';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ErrorBoundaryProvider>
      <SuspenseProvider>
        <ThemeProvider>
          <LocalizationProvider>
            <AppConfigProvider>
              <QueryClientProvider client={queryClient}>
                <AccessibilityProvider>
                  <BrowserRouter>
                    <RealtimeProvider>
                      <NotificationProvider>{children}</NotificationProvider>
                    </RealtimeProvider>
                  </BrowserRouter>
                </AccessibilityProvider>
              </QueryClientProvider>
            </AppConfigProvider>
          </LocalizationProvider>
        </ThemeProvider>
      </SuspenseProvider>
    </ErrorBoundaryProvider>
  );
}