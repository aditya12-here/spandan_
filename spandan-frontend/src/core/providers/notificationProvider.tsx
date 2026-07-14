/**
 * NotificationProvider — mounts the toast viewport.
 *
 * Decision D-11. Reads `useUiStore.toasts` and renders the viewport.
 * `pushToast()` from feature code enqueues; this provider displays.
 */

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useUiStore } from '@/core/state/stores/uiStore';
import { cn } from '@/core/design-system/foundation/cn';

interface NotificationProviderProps {
  children: ReactNode;
}

const TOAST_TTL_MS = 5000;

function ToastViewport() {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);

  useEffect(() => {
    const timers = toasts
      .filter((t) => t.expiresAt > 0)
      .map((t) => setTimeout(() => dismiss(t.id), Math.max(0, t.expiresAt - Date.now())));
    return () => {
      for (const id of timers) clearTimeout(id);
    };
  }, [toasts, dismiss]);

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="fixed top-4 right-4 z-toast flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          aria-live={t.kind === 'error' ? 'assertive' : 'polite'}
          className={cn(
            'pointer-events-auto min-w-[260px] max-w-sm p-4 rounded-lg shadow-md',
            'bg-surface border border-border-default',
            t.kind === 'success' && 'border-l-4 border-l-feedback-success',
            t.kind === 'error' && 'border-l-4 border-l-feedback-error',
            t.kind === 'warning' && 'border-l-4 border-l-feedback-warning',
            t.kind === 'info' && 'border-l-4 border-l-feedback-info',
          )}
        >
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-body-sm font-medium text-text-primary">{t.title}</p>
              {t.body ? (
                <p className="text-caption text-text-secondary mt-1">{t.body}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-text-tertiary hover:text-text-primary transition-colors duration-fast text-caption"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  // Expose a small helper for feature code to push toasts.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    (window as unknown as { spandanPushToast?: typeof console.info }).spandanPushToast = (
      ...args: unknown[]
    ) => console.info(...args);
  }, []);

  return (
    <>
      {children}
      <ToastViewport />
    </>
  );
}

// Re-export the default TTL so feature code doesn't have to know it.
export const TOAST_DEFAULT_TTL_MS = TOAST_TTL_MS;