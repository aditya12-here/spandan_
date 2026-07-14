import { useEffect, useState } from 'react';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const BREAKPOINT_WIDTHS: Record<Breakpoint, number> = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1440,
  '2xl': 1920,
};

export function useResponsive() {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('lg');

  useEffect(() => {
    const compute = () => {
      const width = window.innerWidth;
      if (width >= BREAKPOINT_WIDTHS['2xl']) setBreakpoint('2xl');
      else if (width >= BREAKPOINT_WIDTHS.xl) setBreakpoint('xl');
      else if (width >= BREAKPOINT_WIDTHS.lg) setBreakpoint('lg');
      else if (width >= BREAKPOINT_WIDTHS.md) setBreakpoint('md');
      else if (width >= BREAKPOINT_WIDTHS.sm) setBreakpoint('sm');
      else setBreakpoint('xs');
    };

    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  return {
    breakpoint,
    isMobile: breakpoint === 'xs' || breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: breakpoint === 'lg' || breakpoint === 'xl' || breakpoint === '2xl',
    isUltrawide: breakpoint === '2xl',
  };
}

export function useIsMobile(): boolean {
  return useResponsive().isMobile;
}

export function useIsTablet(): boolean {
  return useResponsive().isTablet;
}

export function useIsDesktop(): boolean {
  return useResponsive().isDesktop;
}