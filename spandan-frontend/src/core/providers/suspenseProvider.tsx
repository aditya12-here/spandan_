/**
 * SuspenseProvider — top-level Suspense boundary with a skeleton fallback.
 *
 * Decision D-9. Wraps children so the first paint shows a skeleton while
 * the bundle (theme, query client, router) is loading. Route-level Suspense
 * boundaries remain granular for per-route loading states.
 */

import { Suspense } from 'react';
import type { ReactNode } from 'react';

interface SuspenseProviderProps {
  children: ReactNode;
  /** Fallback element. Defaults to a centered spinner. */
  fallback?: ReactNode;
}

function RootSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen flex items-center justify-center bg-canvas"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 rounded-full border-2 border-brand-primary border-t-transparent animate-spin" />
        <p className="text-caption text-text-tertiary">Loading…</p>
      </div>
    </div>
  );
}

export function SuspenseProvider({ children, fallback }: SuspenseProviderProps) {
  return <Suspense fallback={fallback ?? <RootSkeleton />}>{children}</Suspense>;
}