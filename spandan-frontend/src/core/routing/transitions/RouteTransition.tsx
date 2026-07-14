import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '@/core/design-system/foundation/useReducedMotion';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * RouteTransition — 100 ms opacity cross-fade on route change.
 *
 * Decision D-12. Respects prefers-reduced-motion.
 */
export function RouteTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const location = useLocation();
  return (
    <div
      key={location.pathname}
      className={cn(reduced ? 'opacity-100' : 'animate-[fade-in_var(--duration-fast)_var(--ease-standard)]')}
    >
      {children}
    </div>
  );
}