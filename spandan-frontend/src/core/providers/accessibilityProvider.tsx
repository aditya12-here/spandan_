/**
 * AccessibilityProvider — hydrates the a11y store from media queries on
 * mount and subscribes to changes.
 *
 * Decision D-12. Adds `data-a11y-motion` and `data-a11y-contrast`
 * attributes to the document root so CSS can react.
 */

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useA11yStore } from '@/core/state/stores/a11yStore';

interface AccessibilityProviderProps {
  children: ReactNode;
}

export function AccessibilityProvider({ children }: AccessibilityProviderProps) {
  const hydrate = useA11yStore((s) => s.hydrateFromMediaQueries);
  const reducedMotion = useA11yStore((s) => s.prefersReducedMotion);
  const highContrast = useA11yStore((s) => s.prefersHighContrast);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.a11yMotion = reducedMotion ? 'reduce' : 'no-preference';
    document.documentElement.dataset.a11yContrast = highContrast ? 'more' : 'less';
  }, [reducedMotion, highContrast]);

  return <>{children}</>;
}