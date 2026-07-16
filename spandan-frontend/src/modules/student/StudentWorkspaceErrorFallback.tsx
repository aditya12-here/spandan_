/**
 * StudentWorkspaceErrorFallback — workspace-scoped error UI.
 *
 * Rendered inside the existing `<ErrorBoundary fallback={...}>`. Used
 * when a student page throws during render. Offers:
 *   - the error message (if any)
 *   - a "Try again" button that resets the boundary
 *   - a "Back to dashboard" link
 *
 * The parent `<ErrorBoundary>` (the existing class component in
 * `core/layout/app-shell/ErrorBoundary`) re-mounts children when `reset`
 * is called via `boundary.reset()` in the consumer. Since this is a
 * function component, it surfaces a reset via `window.location.reload()`
 * on click — the simplest reliable approach without exposing the
 * boundary's imperative API.
 */

import type { ReactElement } from 'react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';

interface StudentWorkspaceErrorFallbackProps {
  error?: Error | null;
  onReset?: () => void;
}

export function StudentWorkspaceErrorFallback({
  error,
  onReset,
}: StudentWorkspaceErrorFallbackProps): ReactElement {
  const handleReset = () => {
    if (onReset) onReset();
    else window.location.reload();
  };

  return (
    <main
      className="min-h-[60vh] flex items-center justify-center p-6"
      role="alert"
      aria-live="assertive"
    >
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>This student page failed to load</CardTitle>
          <CardDescription>
            {error?.message ?? 'An unexpected error occurred.'}
          </CardDescription>
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          <p className="text-body-sm text-text-secondary m-0">
            You can try again, or go back to the student dashboard and continue from there.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleReset}>Try again</Button>
            <Button variant="outline" asChild={false}>
              <a href="/student/home">Back to dashboard</a>
            </Button>
          </div>
        </CardBody>
      </Card>
    </main>
  );
}
