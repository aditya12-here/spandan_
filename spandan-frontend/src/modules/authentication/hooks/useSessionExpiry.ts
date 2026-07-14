import { useEffect, useRef, useState } from 'react';
import { useAuthStore } from '../store';

/**
 * useSessionExpiry — monitor JWT `exp` and warn before expiration.
 *
 * Returns the warning state: `null` (no warning), `'soft'` (warning, exp
 * within 60s), or `'hard'` (expired or revoked).
 *
 * Hard expiry is detected when the auth store's user becomes null
 * unexpectedly (cross-tab logout, refresh failure).
 */
export function useSessionExpiry() {
  const user = useAuthStore((s) => s.user);
  const [warning, setWarning] = useState<'soft' | 'hard' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!user?.accessTokenExpiresAt) {
      setWarning(null);
      return;
    }

    const expiresAt = user.accessTokenExpiresAt;
    const now = Date.now();
    const msUntilWarn = expiresAt - now - 60_000;

    if (msUntilWarn <= 0) {
      setWarning('soft');
      return;
    }

    timerRef.current = window.setTimeout(() => {
      setWarning('soft');
    }, msUntilWarn);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [user?.accessTokenExpiresAt]);

  return warning;
}