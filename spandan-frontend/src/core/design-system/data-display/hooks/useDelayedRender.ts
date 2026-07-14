import { useEffect, useRef, useState } from 'react';

/**
 * useDelayedRender — render a component only after it has been visible
 * (or after a minimum delay). Used for below-the-fold Metric Cards so we
 * don't run count-up animations for cards the user can't see.
 *
 * Usage:
 *   const shouldRender = useDelayedRender(cardRef, 200);
 *   if (!shouldRender) return <Skeleton />;
 *   return <MetricCard ... />;
 *
 * If the element scrolls into view before the delay elapses, it renders
 * immediately. If never visible, it renders after `delayMs` to avoid
 * permanently hidden content in tall layouts.
 */
export function useDelayedRender<T extends Element>(
  ref: React.RefObject<T>,
  delayMs = 150,
): boolean {
  const [shouldRender, setShouldRender] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const reveal = () => {
      if (cancelled) return;
      setShouldRender(true);
    };

    if (typeof IntersectionObserver === 'undefined' || !ref.current) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal();
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: '50px' },
    );

    observer.observe(ref.current);

    timerRef.current = window.setTimeout(reveal, delayMs);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [ref, delayMs]);

  return shouldRender;
}