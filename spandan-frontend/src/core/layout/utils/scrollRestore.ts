import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollRestoration — restore scroll position on back/forward, scroll to
 * top on new pushes.
 *
 * Behavior:
 *   - On PUSH (new) navigation: scroll to top (0, 0).
 *   - On POP (back/forward): restore the previously-saved position for
 *     the destination route.
 *
 * Saves position into `sessionStorage` keyed by pathname + search.
 */
export function useScrollRestoration(): void {
  const location = useLocation();
  const actionRef = useRef<'PUSH' | 'POP'>('PUSH');
  const prevPathRef = useRef<string>(location.pathname + location.search);

  useEffect(() => {
    const key = (path: string) => 'spandan:scroll:' + path;

    const currentPath = location.pathname + location.search;

    if (actionRef.current === 'POP') {
      const saved = sessionStorage.getItem(key(currentPath));
      if (saved !== null) {
        window.scrollTo({ top: parseInt(saved, 10) || 0, behavior: 'instant' as ScrollBehavior });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    // Save current position before the next navigation
    const onBeforeUnload = () => {
      sessionStorage.setItem(key(currentPath), String(window.scrollY));
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    // Also save on a microtask before the next effect
    const handle = window.setTimeout(() => {
      sessionStorage.setItem(key(currentPath), String(window.scrollY));
    }, 0);

    prevPathRef.current = currentPath;

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.clearTimeout(handle);
    };
  }, [location.pathname, location.search]);
}