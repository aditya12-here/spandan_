import { useEffect, useRef, useState } from 'react';

/**
 * useRealtimeNumber — smoothly interpolate a numeric value when it changes.
 *
 * Unlike `useCountUp` (which animates from 0 → target on mount), this hook
 * animates from the previous value → new value whenever the source value
 * changes. It is intended for live dashboards where a metric updates every
 * few seconds (e.g. live participation rate, response count).
 *
 * Performance:
 *   - Uses `requestAnimationFrame` for smooth 60fps
 *   - Bails out if the new value equals the previous
 *   - Cleans up the rAF handle on unmount
 *   - Respects `prefers-reduced-motion: reduce` by jumping instantly
 *
 * @param value       The current target value (from props / query).
 * @param durationMs  Animation duration in milliseconds (default 250).
 * @returns           The currently-displayed (interpolated) number.
 */
export function useRealtimeNumber(value: number, durationMs = 250): number {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const startRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (value === fromRef.current) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    fromRef.current = value;
    startRef.current = null;

    const animate = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const t = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = fromRef.current + (value - fromRef.current) * eased;
      setDisplay(next);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
        startRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, durationMs]);

  return display;
}