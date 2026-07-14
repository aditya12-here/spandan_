/**
 * useBreakpoint — returns the named breakpoint the viewport matches.
 */
import { useEffect, useState } from 'react';
import type { Breakpoint } from './useResponsive';

const ORDER: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
const WIDTHS: Record<Breakpoint, number> = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1440,
  '2xl': 1920,
};

export function useBreakpoint(): Breakpoint {
  const [bp, setBp] = useState<Breakpoint>('lg');
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const compute = () => {
      const w = window.innerWidth;
      let chosen: Breakpoint = 'xs';
      for (const key of ORDER) {
        if (w >= WIDTHS[key]) chosen = key;
      }
      setBp(chosen);
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);
  return bp;
}