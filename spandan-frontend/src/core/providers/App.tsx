import { AppShell } from '@/core/layout/app-shell/AppShell';
import { Providers } from './Providers';
import { AppRouter } from '@/core/routing';
import { RouteTransition } from '@/core/routing/transitions/RouteTransition';
import { useDocumentRoute, useFocusRoute, useScrollRestoration } from '@/core/routing';
import { SessionExpiredDialog } from '@/modules/authentication/components/SessionExpiredDialog';
import { DataDisplayShowcase } from '@/core/design-system/showcase/DataDisplayShowcase';

/**
 * App — top-level router.
 *
 * `BrowserRouter` lives in `core/providers/Providers.tsx` (Phase 4) so the
 * entire provider tree has access to the router. This file is now a thin
 * shell: Providers → AppShell → AppRouter + chrome (transitions, focus,
 * title, session dialog).
 */
function RouteEffects() {
  useDocumentRoute();
  useFocusRoute();
  useScrollRestoration();
  return null;
}

export function App() {
  return (
    <Providers>
      <RouteEffects />
      <AppShell>
        <RouteTransition>
          <AppRouter />
        </RouteTransition>
      </AppShell>
      <DevDataDisplay />
      <SessionExpiredDialog />
    </Providers>
  );
}

/**
 * Optional dev-only showcase for the data display library. Mounted at
 * `/data-display` (outside the registry because it's a dev surface, not
 * a product surface).
 */
function DevDataDisplay() {
  if (typeof window === 'undefined') return null;
  if (window.location.pathname !== '/data-display') return null;
  return <DataDisplayShowcase />;
}