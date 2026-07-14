import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { matchRoute } from '../registry/helpers';
import { routeRegistry } from '../registry/routeRegistry';

/**
 * useDocumentRoute — sets `document.title` from registry metadata.
 *
 * Decision D-17.
 */
export function useDocumentRoute() {
  const location = useLocation();
  useEffect(() => {
    const match = matchRoute(routeRegistry, location.pathname);
    const title = match?.route.meta.title;
    if (title) {
      document.title = `${title} • Spandan`;
    } else {
      document.title = 'Spandan';
    }
  }, [location.pathname]);
}