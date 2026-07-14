import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

/**
 * MaintenanceGuard — when VITE_MAINTENANCE_MODE is on, redirect all
 * routes (except `/maintenance`) to the maintenance view.
 *
 * Build-time toggle. Read once on mount (cheap).
 */
export function MaintenanceGuard({ children }: { children: ReactNode }) {
  const enabled = import.meta.env.VITE_MAINTENANCE_MODE === 'true';
  if (enabled) return <Navigate to="/maintenance" replace />;
  return <>{children}</>;
}