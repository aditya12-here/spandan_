/**
 * Public API for the Frontend Providers layer (core/providers).
 *
 * The Providers component is the composition root. Each provider is also
 * exported for tests and advanced composition.
 */

// Composition root
export { Providers } from './Providers';

// Individual providers
export { ErrorBoundaryProvider } from './errorBoundaryProvider';
export { SuspenseProvider } from './suspenseProvider';
export { AppConfigProvider, useAppConfig } from './appConfigProvider';
export type { AppConfig } from './appConfigProvider';
export { AccessibilityProvider } from './accessibilityProvider';
export { NotificationProvider, TOAST_DEFAULT_TTL_MS } from './notificationProvider';
export { LocalizationProvider } from '@/common/localization';

// Re-exports — ThemeProvider and RealtimeProvider live in other layers
// but are part of the provider tree.
export { ThemeProvider, useTheme } from '@/core/design-system/foundation/ThemeProvider';
export type { ThemeMode, ResolvedTheme } from '@/core/design-system/foundation/ThemeProvider';
export { RealtimeProvider } from '@/core/websocket';

// Test helpers
export {
  composeTestProviders,
  resetGlobalStateForTest,
} from './testComposeProviders';
export type { TestProvidersOptions } from './testComposeProviders';