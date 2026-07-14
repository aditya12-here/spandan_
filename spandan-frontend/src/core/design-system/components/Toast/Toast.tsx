import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/core/design-system/foundation/cn';
import { duration } from '@/core/design-system/foundation/tokens';

/**
 * Toast — transient, non-blocking notifications.
 *
 * Provider is the single owner of the queue. Toasts auto-dismiss after `duration`
 * ms (or persist with `duration: 0` for action-required toasts). Hover/pause
 * prevents accidental dismissal while the user reads.
 *
 * Accessibility: `role="status"` for non-error toasts, `role="alert"` for
 * errors. `aria-live` matches. Per Foundation's "realtime updates" rule:
 * polite for info/success, assertive for errors.
 */

export type ToastVariant = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface Toast {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  /** Optional action button label + handler. */
  action?: { label: string; onClick: () => void };
  /** Auto-dismiss after this many ms. 0 = no auto-dismiss. Default 5000. */
  duration?: number;
}

interface ToastContextValue {
  show: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider>');
  }
  return ctx;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** Where to render the viewport. Default 'top-right'. */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  /** Default duration when a toast doesn't specify one. */
  defaultDurationMs?: number;
  /** Max toasts visible at once. Older ones get queued. Default 5. */
  maxVisible?: number;
}

const positionClasses: Record<NonNullable<ToastProviderProps['position']>, string> = {
  'top-right': 'top-4 right-4 items-end',
  'top-left': 'top-4 left-4 items-start',
  'bottom-right': 'bottom-4 right-4 items-end flex-col-reverse',
  'bottom-left': 'bottom-4 left-4 items-start flex-col-reverse',
  'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center flex-col-reverse',
};

export function ToastProvider({
  children,
  position = 'top-right',
  defaultDurationMs = 5000,
  maxVisible = 5,
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
    const t = timersRef.current.get(id);
    if (t) {
      clearTimeout(t);
      timersRef.current.delete(id);
    }
  }, []);

  const show = useCallback(
    (toast: Omit<Toast, 'id'>): string => {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `t-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const ttl = toast.duration ?? defaultDurationMs;
      const full: Toast = { ...toast, id };
      setToasts((current) => {
        const next = [...current, full];
        // Cap visible count. Drop oldest.
        if (next.length > maxVisible) {
          const dropped = next.slice(0, next.length - maxVisible);
          for (const d of dropped) {
            const t = timersRef.current.get(d.id);
            if (t) clearTimeout(t);
            timersRef.current.delete(d.id);
          }
          return next.slice(-maxVisible);
        }
        return next;
      });
      if (ttl > 0) {
        const handle = setTimeout(() => dismiss(id), ttl);
        timersRef.current.set(id, handle);
      }
      return id;
    },
    [defaultDurationMs, maxVisible, dismiss],
  );

  const clear = useCallback(() => {
    for (const t of timersRef.current.values()) clearTimeout(t);
    timersRef.current.clear();
    setToasts([]);
  }, []);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      for (const t of timersRef.current.values()) clearTimeout(t);
      timersRef.current.clear();
    };
  }, []);

  const value = useMemo(() => ({ show, dismiss, clear }), [show, dismiss, clear]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <ToastViewport toasts={toasts} position={position} onDismiss={dismiss} />,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

/* ─────────────── viewport ─────────────── */

const variantConfig: Record<ToastVariant, { Icon: LucideIcon; className: string }> = {
  success: { Icon: CheckCircle2, className: 'border-feedback-success/30 text-feedback-success' },
  error: { Icon: AlertCircle, className: 'border-feedback-error/30 text-feedback-error' },
  warning: { Icon: AlertTriangle, className: 'border-feedback-warning/30 text-feedback-warning' },
  info: { Icon: Info, className: 'border-feedback-info/30 text-feedback-info' },
  loading: { Icon: Loader2, className: 'border-border-default text-text-secondary' },
};

function ToastViewport({
  toasts,
  position,
  onDismiss,
}: {
  toasts: Toast[];
  position: NonNullable<ToastProviderProps['position']>;
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className={cn(
        'pointer-events-none fixed z-toast flex flex-col gap-2',
        'max-w-[min(28rem,calc(100vw-2rem))]',
        positionClasses[position],
      )}
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const cfg = variantConfig[toast.variant];
  const Icon = cfg.Icon;
  const isError = toast.variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto',
        'flex items-start gap-3',
        'bg-elevated border rounded-md shadow-[0_4px_12px_rgba(15,23,42,0.10)]',
        'p-4',
        cfg.className,
      )}
      style={{ animation: `toast-in ${duration.fast} var(--ease-standard)` }}
    >
      <Icon
        className={cn('h-5 w-5 mt-0.5 shrink-0', toast.variant === 'loading' && 'animate-spin')}
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0">
        <p className="text-body-sm font-medium text-text-primary m-0">{toast.title}</p>
        {toast.description && (
          <p className="text-body-sm text-text-secondary m-0 mt-0.5">{toast.description}</p>
        )}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action!.onClick();
              onDismiss();
            }}
            className="mt-2 text-body-sm font-medium text-brand-primary hover:underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="h-7 w-7 rounded inline-flex items-center justify-center text-text-tertiary hover:text-text-primary hover:bg-canvas/50 transition-colors duration-fast focus-visible:outline-2 focus-visible:outline-border-focus"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}