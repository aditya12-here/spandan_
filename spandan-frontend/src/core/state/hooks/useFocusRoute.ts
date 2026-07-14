/**
 * useFocusRoute — focus management on route change.
 *
 * Decision D-14. Mounted in `App.tsx` (or in `AppRouter`). When the
 * location changes, the `<main id="spandan-main-content" tabindex="-1">`
 * landmark receives focus for screen readers and keyboard users.
 *
 * Falls back to a mutation observer so the focus still moves when the
 * `<main>` element is mounted *after* the location change (e.g. on a
 * cold navigation that re-creates the tree).
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useFocusRoute(): void {
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    const attempt = () => {
      if (cancelled) return;
      const el = document.getElementById('spandan-main-content');
      if (el instanceof HTMLElement) {
        el.focus({ preventScroll: true });
        return;
      }
      // Main not yet mounted; retry on the next animation frame.
      raf = window.requestAnimationFrame(attempt);
    };
    attempt();
    return () => {
      cancelled = true;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [location.pathname, location.search]);
}