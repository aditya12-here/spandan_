import { useEffect, useRef, useState } from 'react';

/**
 * useCountUp — RAF-driven number animation.
 *
 * Animates from the current displayed value to `target` over `durationMs`.
 * Pure RAF, no library, ~40 lines.
 *
 * Respects `prefers-reduced-motion`: when reduced, jumps to target instantly.
 *
 * Per doc "Animations → Number Transitions" requirement.
 */
export function useCountUp(target: number, durationMs = 600): number {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [value, setValue] = useState<number>(target);
  const fromRef = useRef<number>(target);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReduced) {
      setValue(target);
      return;
    }

    const from = value;
    fromRef.current = from;
    startRef.current = performance.now();
    const initialTarget = target;

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const t = Math.min(1, elapsed / durationMs);
      // ease-out cubic for a satisfying deceleration
      const eased = 1 - Math.pow(1 - t, 3);
      const next = fromRef.current + (initialTarget - fromRef.current) * eased;
      setValue(next);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
    // We intentionally exclude `value` from deps to avoid restart-on-render loops;
    // the hook reads the latest via the closure capture inside `from`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs, prefersReduced]);

  return value;
}
