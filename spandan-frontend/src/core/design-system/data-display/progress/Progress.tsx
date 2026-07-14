import { useId, type ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Progress — three primitives for showing progress visually.
 *
 * Per doc "Progress Indicator" — Linear, Circular, Stepper.
 * All three are presentation-only: the caller passes the value; the component
 * animates the visual change. No analytics, no "should I do this".
 *
 * `prefers-reduced-motion` honored via Foundation's existing global rule.
 *
 * Accessibility: each primitive exposes its value to screen readers via
 * `aria-valuenow/min/max` and `role="progressbar"` (Linear/Circular) or
 * `role="list"/"listitem"` + visible text (Stepper).
 */

interface BaseProps {
  /** 0–100. Clamped internally. */
  value: number;
  /** Optional accessible label, otherwise the screen reader reads the percentage. */
  label?: string;
  className?: string;
}

/* ─────────── Linear ─────────── */

const sizeMap = {
  sm: 'h-1',
  md: 'h-1.5',
  lg: 'h-2.5',
} as const;

interface LinearProgressProps extends BaseProps {
  size?: keyof typeof sizeMap;
  /** Show "75%" next to the bar. */
  showValue?: boolean;
  /** Tone — maps to Foundation feedback colors. Default 'brand'. */
  tone?: 'brand' | 'success' | 'warning' | 'error';
}

const toneBar = {
  brand: 'bg-brand-primary',
  success: 'bg-feedback-success',
  warning: 'bg-feedback-warning',
  error: 'bg-feedback-error',
} as const;

export function LinearProgress({
  value,
  label,
  size = 'md',
  showValue = false,
  tone = 'brand',
  className,
}: LinearProgressProps) {
  const id = useId();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('flex items-center gap-3 w-full', className)}
    >
      <div
        className={cn('flex-1 bg-subtle rounded-full overflow-hidden', sizeMap[size])}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        aria-labelledby={label ? id : undefined}
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-slow ease-standard', toneBar[tone])}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showValue && (
        <span className="text-caption text-text-secondary tnum shrink-0 w-10 text-right">
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  );
}

/* ─────────── Circular ─────────── */

interface CircularProgressProps extends BaseProps {
  size?: number; // px diameter
  strokeWidth?: number;
  tone?: 'brand' | 'success' | 'warning' | 'error';
  showValue?: boolean;
  centerLabel?: ReactNode; // text inside the ring (e.g. "75%")
}

export function CircularProgress({
  value,
  label,
  size = 96,
  strokeWidth = 8,
  tone = 'brand',
  showValue = true,
  centerLabel,
  className,
}: CircularProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const strokeColor = toneBar[tone].replace('bg-', 'text-');

  return (
    <div
      className={cn('relative inline-flex', className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn('transition-[stroke-dashoffset] duration-slower ease-standard', strokeColor)}
        />
      </svg>
      {(showValue || centerLabel) && (
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          {centerLabel ?? (
            <span className="text-h4 font-semibold text-text-primary tnum">
              {Math.round(clamped)}%
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/* ─────────── Stepper ─────────── */

export interface StepperStep {
  /** Stable id used as the React key. */
  id: string;
  /** Visible label. */
  label: string;
  /** Optional description below the label. */
  description?: string;
}

interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. 0-based. */
  current: number;
  /** Tone for the active step. */
  tone?: 'brand' | 'success';
  /** Connect steps with a vertical or horizontal line. */
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const stateClasses = {
  done: {
    circle: 'bg-feedback-success text-text-inverse border-feedback-success',
    text: 'text-text-primary',
    line: 'bg-feedback-success',
  },
  current: {
    circle: 'bg-brand-primary text-text-inverse border-brand-primary',
    text: 'text-text-primary font-medium',
    line: 'bg-border-subtle',
  },
  upcoming: {
    circle: 'bg-surface text-text-tertiary border-border-default',
    text: 'text-text-tertiary',
    line: 'bg-border-subtle',
  },
} as const;

export function Stepper({
  steps,
  current,
  tone = 'brand',
  orientation = 'horizontal',
  className,
}: StepperProps) {
  return (
    <ol
      className={cn(
        'flex',
        orientation === 'horizontal' ? 'flex-row items-start' : 'flex-col',
        className,
      )}
      aria-label="Progress steps"
    >
      {steps.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'upcoming';
        const classes = stateClasses[state];
        const isLast = i === steps.length - 1;
        return (
          <li
            key={step.id}
            className={cn(
              'flex',
              orientation === 'horizontal'
                ? 'flex-1 flex-col items-start'
                : 'flex-row items-start',
            )}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  'inline-flex h-7 w-7 items-center justify-center rounded-full border text-caption font-semibold shrink-0',
                  classes.circle,
                  state === 'current' && tone === 'success' && 'bg-feedback-success border-feedback-success',
                )}
                aria-hidden="true"
              >
                {state === 'done' ? '✓' : i + 1}
              </span>
              <div>
                <p className={cn('text-body-sm m-0', classes.text)}>{step.label}</p>
                {step.description && (
                  <p className="text-caption text-text-secondary m-0 mt-0.5">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  'block',
                  orientation === 'horizontal'
                    ? 'h-0.5 w-full mt-3.5'
                    : 'w-0.5 h-6 ml-3.5 my-1',
                  classes.line,
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
