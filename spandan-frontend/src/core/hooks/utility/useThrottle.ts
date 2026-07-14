/**
 * useThrottle — throttles a value to at most one update per `ms` ms.
 */
import { useEffect, useRef, useState } from 'react';

export function useThrottle<T>(value: T, ms: number): T {
  const [throttled, setThrottled] = useState(value);
  const lastRan = useRef(Date.now());
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (Date.now() - lastRan.current >= ms) {
        setThrottled(value);
        lastRan.current = Date.now();
      }
    }, ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return throttled;
}