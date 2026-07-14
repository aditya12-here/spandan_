import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { Spinner } from '@/core/design-system/components/Spinner';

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