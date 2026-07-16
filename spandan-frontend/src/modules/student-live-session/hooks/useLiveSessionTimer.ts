import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseLiveSessionTimerResult {
  remaining: number;
  isExpired: boolean;
  isRunning: boolean;
  reset: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
}

export function useLiveSessionTimer(
  initialSeconds: number,
  onExpire?: () => void,
): UseLiveSessionTimerResult {
  const [remaining, setRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(true);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback((seconds: number) => {
    clearTimer();
    setRemaining(seconds);
    setIsRunning(true);

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          clearTimer();
          setIsRunning(false);
          onExpireRef.current?.();
          return 0;
        }
        return next;
      });
    }, 1000);
  }, [clearTimer]);

  useEffect(() => {
    startTimer(initialSeconds);
    return clearTimer;
  }, [initialSeconds, startTimer, clearTimer]);

  const reset = useCallback((seconds: number) => {
    startTimer(seconds);
  }, [startTimer]);

  const pause = useCallback(() => {
    clearTimer();
    setIsRunning(false);
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (remaining > 0) {
      setIsRunning(true);
      intervalRef.current = setInterval(() => {
        setRemaining((prev) => {
          const next = prev - 1;
          if (next <= 0) {
            clearTimer();
            setIsRunning(false);
            onExpireRef.current?.();
            return 0;
          }
          return next;
        });
      }, 1000);
    }
  }, [remaining, clearTimer]);

  return {
    remaining,
    isExpired: remaining <= 0,
    isRunning,
    reset,
    pause,
    resume,
  };
}
