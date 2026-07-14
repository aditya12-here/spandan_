import { cn } from '@/core/design-system/foundation/cn';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { LinearProgress, CircularProgress } from '../progress/Progress';
import { AnimatedNumber, formatters } from '../number/AnimatedNumber';
import { StatusBadge } from '../status/StatusBadge';
import type { StatusValue } from '../status/StatusBadge';
import type { TrendDirection } from '../types/common';

/**
 * ScoreCard — single big score with breakdown + progress + comparison.
 *
 * Used for Quiz Score, Session Score, Homework Score, Overall Performance,
 * and Evaluation Score. All are visually similar: a big number, supporting
 * context, a grade letter, and a comparison vs target.
 *
 * Composes the existing Card primitive + AnimatedNumber + Progress primitives.
 * No new visual language.
 *
 * Grade is **backend-provided** when supplied via `grade` prop. Falls back
 * to a simple A/B/F mapping only if the backend omits it. Production callers
 * should always pass the grade from the API.
 *
 * Accessibility:
 *   - Big number has `aria-live="polite"` so updates are announced
 *   - Grade announced explicitly ("Grade: A")
 *   - Trend announced semantically ("Score increased")
 */

export type ScoreVariant = 'quiz' | 'session' | 'homework' | 'overall' | 'evaluation';

export type GradeTone = 'success' | 'warning' | 'error';

export interface ScoreCardProps {
  /** Heading for the card (e.g. "Quiz 3 — Photosynthesis"). */
  title: string;
  /** Sub-heading (e.g. "Grade 9 Biology · 12 questions"). */
  description?: string;
  /** Score 0-100 (interpreted as percentage). */
  score: number;
  /** Pass mark — renders a horizontal target line. Default 60. */
  passMark?: number;
  /** Backend-provided grade letter (e.g. "A+", "B-"). Falls back to derived. */
  grade?: string;
  /** Grade tone. Backend-provided or derived from score. */
  gradeTone?: GradeTone;
  /** Optional status — drives the StatusBadge tone. */
  status?: StatusValue;
  /** Optional trend (up/down/flat vs previous attempt). */
  trend?: TrendDirection;
  /** Pre-computed comparison text (e.g. "↑ 8 vs class average"). */
  comparison?: string;
  /** When true, renders the score as a circular ring. Default false. */
  variant?: 'linear' | 'circular';
  /** Optional meta — e.g. "Submitted Mar 12". */
  meta?: string;
  /** Visual state. */
  state?: 'default' | 'loading' | 'empty' | 'error';
  errorMessage?: string;
  className?: string;
}

function deriveGrade(score: number): { letter: string; tone: GradeTone } {
  if (score >= 80) return { letter: 'A', tone: 'success' };
  if (score >= 60) return { letter: 'B', tone: 'success' };
  if (score >= 40) return { letter: 'C', tone: 'warning' };
  return { letter: 'F', tone: 'error' };
}

const trendGlyph: Record<TrendDirection, string> = {
  up: '↑',
  down: '↓',
  flat: '→',
};

const trendClasses: Record<TrendDirection, string> = {
  up: 'text-feedback-success',
  down: 'text-feedback-error',
  flat: 'text-text-tertiary',
};

const trendLabel: Record<TrendDirection, string> = {
  up: 'Score increased',
  down: 'Score decreased',
  flat: 'No change',
};

export function ScoreCard({
  title,
  description,
  score,
  passMark = 60,
  grade,
  gradeTone,
  status,
  trend,
  comparison,
  variant = 'linear',
  meta,
  state = 'default',
  errorMessage,
  className,
}: ScoreCardProps) {
  if (state === 'loading') {
    return (
      <Card className={cn('flex flex-col gap-4', className)} aria-busy="true">
        <CardHeader>
          <div className="min-w-0 flex-1">
            <Skeleton className="h-4 w-2/3 mb-2" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-9 w-9 rounded-full" />
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="h-2 w-full" />
        </CardBody>
      </Card>
    );
  }

  if (state === 'empty') {
    return (
      <Card className={cn(className)}>
        <CardHeader>
          <div className="min-w-0">
            <CardTitle>{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-body text-text-tertiary m-0">No score recorded yet.</p>
        </CardBody>
      </Card>
    );
  }

  if (state === 'error') {
    return (
      <Card className={cn('border border-feedback-error', className)} role="alert">
        <CardHeader>
          <div className="min-w-0">
            <CardTitle className="!text-feedback-error">{title}</CardTitle>
            {description ? <CardDescription>{description}</CardDescription> : null}
          </div>
        </CardHeader>
        <CardBody>
          <p className="text-body-sm text-feedback-error m-0">
            {errorMessage ?? 'Could not load this score.'}
          </p>
        </CardBody>
      </Card>
    );
  }

  const clamped = Math.max(0, Math.min(100, score));
  const derived = deriveGrade(clamped);
  const gradeLetter = grade ?? derived.letter;
  const tone = gradeTone ?? derived.tone;
  const toneClass =
    tone === 'success'
      ? 'bg-feedback-success-bg text-feedback-success'
      : tone === 'warning'
        ? 'bg-feedback-warning-bg text-feedback-warning'
        : 'bg-feedback-error-bg text-feedback-error';

  return (
    <Card className={cn('flex flex-col gap-4', className)} role="group" aria-label={`${title} score`}>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {status ? <StatusBadge status={status} /> : null}
          <span
            className={cn(
              'inline-flex items-center justify-center h-9 w-9 rounded-full',
              'text-h5 font-bold',
              toneClass,
            )}
            aria-label={`Grade: ${gradeLetter}`}
          >
            {gradeLetter}
          </span>
        </div>
      </CardHeader>

      <CardBody className="flex items-center gap-6">
        {variant === 'circular' ? (
          <CircularProgress
            value={clamped}
            size={112}
            strokeWidth={10}
            tone={clamped >= passMark ? 'success' : 'error'}
            centerLabel={
              <span
                className="text-h2 font-semibold tnum"
                aria-live="polite"
                aria-atomic="true"
              >
                <AnimatedNumber value={clamped} format={formatters.identity} precision={0} />
                <span className="text-caption text-text-secondary ml-0.5">%</span>
              </span>
            }
          />
        ) : (
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-baseline gap-2">
              <span
                className="text-h1 font-semibold tnum text-text-primary"
                aria-live="polite"
                aria-atomic="true"
              >
                <AnimatedNumber value={clamped} format={formatters.identity} precision={0} />
                <span className="text-h4 text-text-secondary ml-1">%</span>
              </span>
              {trend ? (
                <span
                  className={cn('text-caption font-medium', trendClasses[trend])}
                  aria-label={trendLabel[trend]}
                >
                  <span aria-hidden="true">{trendGlyph[trend]}</span>
                </span>
              ) : null}
            </div>
            <LinearProgress
              value={clamped}
              tone={clamped >= passMark ? 'success' : 'error'}
            />
            <div className="flex items-center justify-between text-caption text-text-secondary tnum">
              <span>Pass mark {passMark}%</span>
              {comparison ? (
                <span
                  className={cn(
                    trend ? trendClasses[trend] : 'text-text-secondary',
                    'font-medium',
                  )}
                >
                  {comparison}
                </span>
              ) : null}
              {meta ? <span>{meta}</span> : null}
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}