import { useEffect, useState } from 'react';

/**
 * useReducedMotion — programmatic access to the user's motion preference.
 *
 * Returns `true` if `prefers-reduced-motion: reduce` matches.
 *
 * Components that drive animations should respect this either:
 *   - Inline: check the flag and skip the animation, or
 *   - CSS: rely on the global `@media (prefers-reduced-motion: reduce)` rule
 *     in `tokens.css` which collapses all transitions to 0.01ms.
 *
 * Use this hook when you need to make JS-driven decisions (e.g. don't animate
 * a count-up, don't fire a marquee, etc.).
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return reduced;
}