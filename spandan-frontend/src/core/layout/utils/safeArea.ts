import { useEffect, useState } from 'react';

/**
 * useSafeAreaInsets — read the device's safe-area values from CSS env().
 *
 * Returns the top/bottom inset values in pixels. Used by chrome
 * elements (Header, BottomNav) to clear device notches and home
 * indicators.
 *
 * For the actual CSS, prefer `padding: max(env(safe-area-inset-top), 0px)`
 * inline. This hook is for JS-side decisions.
 */
interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

const ZERO: SafeAreaInsets = { top: 0, bottom: 0, left: 0, right: 0 };

function readInset(name: 'top' | 'right' | 'bottom' | 'left'): number {
  if (typeof window === 'undefined' || typeof getComputedStyle === 'undefined') {
    return 0;
  }
  const probe = document.createElement('div');
  probe.style.paddingTop = 'env(safe-area-inset-' + name + ')';
  probe.style.position = 'fixed';
  probe.style.visibility = 'hidden';
  document.body.appendChild(probe);
  const value = parseFloat(getComputedStyle(probe).paddingTop) || 0;
  document.body.removeChild(probe);
  return value;
}

export function useSafeAreaInsets(): SafeAreaInsets {
  const [insets, setInsets] = useState<SafeAreaInsets>(ZERO);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setInsets({
      top: readInset('top'),
      right: readInset('right'),
      bottom: readInset('bottom'),
      left: readInset('left'),
    });
    const onResize = () => {
      setInsets({
        top: readInset('top'),
        right: readInset('right'),
        bottom: readInset('bottom'),
        left: readInset('left'),
      });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return insets;
}

/** Returns true if the device has any safe-area insets (notch, home indicator). */
export function useHasSafeArea(): boolean {
  const insets = useSafeAreaInsets();
  return insets.top > 0 || insets.bottom > 0 || insets.left > 0 || insets.right > 0;
}