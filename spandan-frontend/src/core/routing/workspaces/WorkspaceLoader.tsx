import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { Spinner } from '@/core/design-system/components/Spinner';

/**
 * WorkspaceLoader — Suspense fallback for lazy workspace chunks.
 *
 * Decision D-18: single Suspense boundary per workspace, not per route.
 */
export function WorkspaceLoader({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-live="polite"
          className="min-h-[60vh] flex items-center justify-center"
        >
          <Spinner size="lg" label="Loading workspace" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}