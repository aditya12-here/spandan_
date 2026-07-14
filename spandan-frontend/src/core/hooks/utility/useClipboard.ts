/**
 * useClipboard — wraps `navigator.clipboard.writeText` with a fallback
 * to the legacy `document.execCommand('copy')` for older browsers.
 *
 * Returns `{ copy, copied, error }`. `copied` resets to false after
 * `resetMs` ms (default 1500) so the UI can flash a confirmation.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseClipboardResult {
  copy: (text: string) => Promise<boolean>;
  copied: boolean;
  error: Error | null;
}

export function useClipboard(options: { resetMs?: number } = {}): UseClipboardResult {
  const { resetMs = 1500 } = options;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          // Legacy fallback for older browsers / non-secure contexts.
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (!ok) throw new Error('execCommand("copy") returned false');
        }
        setError(null);
        setCopied(true);
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), resetMs);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return false;
      }
    },
    [resetMs],
  );

  return { copy, copied, error };
}