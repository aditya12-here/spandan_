import { useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Tooltip — small label shown on hover/focus.
 *
 * Pure CSS-positioned via fixed coordinates — no popper.js dependency.
 * Trade-off: works for the four cardinal directions, doesn't handle viewport
 * edges gracefully (keeps API surface tiny). For flip-on-overflow, use Radix
 * Popper or Floating UI (Recommended Enhancement).
 *
 * When NOT to use a tooltip (WAI-ARIA APG guidance):
 *   - For information the user MUST see (use text, error banner, or inline help)
 *   - For interactive content (use a Popover)
 *   - For keyboard-triggered actions without a label (just give the action a label)
 */

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

interface TooltipProps {
  /** The trigger — anything that can receive keyboard focus. */
  children: ReactNode;
  /** Tooltip body. Plain text gets default styling; JSX is allowed. */
  content: ReactNode;
  /** Preferred side. Default `top`. */
  side?: TooltipSide;
  /** ms to wait before showing on hover. Default 300. */
  delayMs?: number;
  className?: string;
}

const sideClasses: Record<TooltipSide, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
};

const arrowClasses: Record<TooltipSide, string> = {
  top: 'top-full left-1/2 -translate-x-1/2 border-l border-b border-border-default',
  right: 'right-full top-1/2 -translate-y-1/2 border-r border-b border-border-default',
  bottom: 'bottom-full left-1/2 -translate-x-1/2 border-r border-t border-border-default',
  left: 'left-full top-1/2 -translate-y-1/2 border-l border-t border-border-default',
};

export function Tooltip({
  children,
  content,
  side = 'top',
  delayMs = 300,
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const scheduleHide = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 100);
  };

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={scheduleHide}
      onFocus={show}
      onBlur={scheduleHide}
    >
      <span aria-describedby={open ? id : undefined}>{children}</span>
      {open && (
        <span
          role="tooltip"
          id={id}
          style={{ transitionDelay: `${delayMs}ms` }}
          className={cn(
            'absolute z-tooltip',
            'px-2 py-1 rounded-md',
            'bg-text-primary text-text-inverse',
            'text-caption font-medium whitespace-nowrap',
            'shadow-[0_2px_8px_rgba(15,23,42,0.18)]',
            'animate-[toast-in_var(--duration-fast)_var(--ease-standard)]',
            sideClasses[side],
            className,
          )}
        >
          {content}
          <span
            aria-hidden="true"
            className={cn(
              'absolute h-2 w-2 rotate-45 bg-text-primary border-0',
              arrowClasses[side],
            )}
          />
        </span>
      )}
    </span>
  );
}