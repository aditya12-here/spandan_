import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';
import { ErrorBoundary } from './ErrorBoundary';
import { LoadingBoundary } from './LoadingBoundary';
import { Header } from '../header/Header';
import { Sidebar } from '../sidebar/Sidebar';
import { ContextPanel } from '../context-panel/ContextPanel';
import { PageLayout } from '../page-layout/PageLayout';
import { BottomNav } from '../navigation/BottomNav';

/**
 * AppShell — the root layout shell.
 *
 * Composes Header + Sidebar + ContextPanel + PageLayout + BottomNav.
 * Responsive: sidebar collapses on tablet, hidden on mobile (BottomNav takes over).
 *
 * Accessibility:
 *   - Skip-link target at top
 *   - `<main role="main">` for primary content
 *   - Banner/Complementary/Navigation landmarks via header/aside/nav
 */
interface AppShellProps {
  children: ReactNode;
  className?: string;
}

export function AppShell({ children, className }: AppShellProps) {
  return (
    <div
      className={cn(
        'min-h-screen bg-canvas text-text-primary',
        'grid grid-rows-[auto_1fr]',
        className,
      )}
    >
      <ErrorBoundary>
        <Header />
        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] min-h-0">
          <Sidebar />
          <main
            role="main"
            className="min-w-0 overflow-x-hidden"
            aria-label="Main content"
          >
            <LoadingBoundary>
              <PageLayout>
                <ContextPanel>{children}</ContextPanel>
              </PageLayout>
            </LoadingBoundary>
          </main>
        </div>
        <BottomNav />
      </ErrorBoundary>
    </div>
  );
}
