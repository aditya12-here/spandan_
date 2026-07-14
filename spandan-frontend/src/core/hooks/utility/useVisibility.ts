/**
 * useVisibility — listens to `document.visibilityState`.
 */
import { useEffect, useState } from 'react';

export type VisibilityState = 'visible' | 'hidden' | 'prerender';

export function useVisibility(): VisibilityState {
  const [state, setState] = useState<VisibilityState>(() => {
    if (typeof document === 'undefined') return 'visible';
    return document.visibilityState as VisibilityState;
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handler = () => setState(document.visibilityState as VisibilityState);
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  return state;
}