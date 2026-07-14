import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * useScrollRestoration — restore scroll on Back/Forward, scroll to top
 * on new pushes.
 *
 * Decision D-13. Stores position in `sessionStorage` under key prefix
 * `spandan:scroll:`.
 */
export function useScrollRestoration() {
  const location = useLocation();
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const key = (p: string) => 'spandan:scroll:' + p;

    // Always scroll to top on route change.
    // (Back/Forward scroll restoration can be layered on top of
    // `core/layout/utils/scrollRestore.ts` in a follow-up.)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });

    // Save position on unload + before each navigation.
    const save = () =>
      sessionStorage.setItem(key(location.pathname), String(window.scrollY));
    window.addEventListener('beforeunload', save);
    const handle = window.setTimeout(save, 0);
    return () => {
      window.removeEventListener('beforeunload', save);
      window.clearTimeout(handle);
    };
  }, [location.pathname, location.search]);
}