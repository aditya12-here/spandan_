import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '@/core/design-system/foundation/ThemeProvider';
import { useReducedMotion } from '@/core/design-system/foundation/useReducedMotion';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * ThemeSwitch — header button to cycle through light/dark/system.
 *
 * Three modes: 'light' | 'dark' | 'system'. Cycles on click.
 * Shows the resolved theme icon (sun/moon) plus a small badge for the
 * mode label on focus.
 *
 * Accessibility:
 *   - aria-label reflects the current mode
 *   - Hidden on screens below `sm` to save header space
 */
export function ThemeSwitch({ className }: { className?: string }) {
  const { mode, resolved, setMode } = useTheme();
  const reduced = useReducedMotion();

  const cycle = () => {
    const order = ['light', 'dark', 'system'] as const;
    const idx = order.indexOf(mode as typeof order[number]);
    const next = order[(idx + 1) % order.length];
    setMode(next);
  };

  const Icon = resolved === 'dark' ? Moon : Sun;
  const label =
    mode === 'system'
      ? 'Theme: system (currently ' + resolved + ')'
      : 'Theme: ' + mode;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={label}
      title={label}
      className={cn(
        'hidden sm:inline-flex',
        'h-9 w-9 items-center justify-center',
        'rounded-md text-text-secondary',
        'hover:bg-subtle transition-colors',
        reduced ? 'duration-instant' : 'duration-fast',
        className,
      )}
    >
      {mode === 'system' ? (
        <Monitor className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Icon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}