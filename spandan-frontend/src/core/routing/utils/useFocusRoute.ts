import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * useFocusRoute — restores focus to the main landmark after each route
 * change. Decision D-14.
 *
 * The `<main id="spandan-main-content" tabindex={-1}>` is mounted by the
 * layout. We focus it on every location change.
 */
export function useFocusRoute() {
  const location = useLocation();
  useEffect(() => {
    const el = document.getElementById('spandan-main-content');
    if (el && el instanceof HTMLElement) {
      // Defer to next frame to let the new page render.
      const handle = window.requestAnimationFrame(() => {
        el.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(handle);
    }
  }, [location.pathname, location.search]);
}