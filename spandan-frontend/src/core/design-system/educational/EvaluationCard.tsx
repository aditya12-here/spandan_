import type { ReactNode } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * EvaluationCard — evaluation profile / grade card.
 *
 * Used when displaying a student's overall evaluation or a rubric score.
 * Distinct from `ScoreCard` (single test) — EvaluationCard is about the
 * holistic picture across multiple criteria.
 */
export interface EvaluationCriterion {
  label: string;
  score: number;
  maxScore?: number;
}

export interface EvaluationCardProps {
  title: string;
  grade?: string;
  score: number;
  criteria?: EvaluationCriterion[];
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}

type GradeTone = 'success' | 'warning' | 'error';

function gradeTone(score: number): GradeTone {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'error';
}

export function EvaluationCard({
  title,
  grade,
  score,
  criteria,
  meta,
  action,
  className,
}: EvaluationCardProps) {
  const tone = gradeTone(score);
  const toneBg: Record<GradeTone, string> = {
    success: 'bg-feedback-success-bg text-feedback-success',
    warning: 'bg-feedback-warning-bg text-feedback-warning',
    error: 'bg-feedback-error-bg text-feedback-error',
  };

  return (
    <Card className={cn('border-l-4 border-l-edu-evaluation', className)}>
      <CardHeader>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className="h-8 w-8 rounded-md bg-edu-evaluation-bg text-edu-evaluation inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ClipboardCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">{title}</CardTitle>
            {meta ? <CardDescription>{meta}</CardDescription> : null}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {grade ? (
            <span
              className={cn(
                'inline-flex items-center justify-center h-9 w-9 rounded-md text-h5 font-bold',
                toneBg[tone],
              )}
              aria-label={`Grade: ${grade}`}
            >
              {grade}
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardBody className="flex flex-col gap-3">
        <div>
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-caption text-text-tertiary">Overall</span>
            <span className="text-h2 font-bold text-text-primary tnum">{score}%</span>
          </div>
          <div
            className="h-2 w-full bg-subtle rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${title} overall score`}
          >
            <div
              className={cn(
                'h-full transition-[width] duration-slow ease-standard',
                tone === 'success' && 'bg-feedback-success',
                tone === 'warning' && 'bg-feedback-warning',
                tone === 'error' && 'bg-feedback-error',
              )}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {criteria && criteria.length > 0 ? (
          <ul className="flex flex-col gap-2 m-0 p-0 list-none">
            {criteria.map((c) => {
              const pct = c.maxScore ? (c.score / c.maxScore) * 100 : c.score;
              return (
                <li key={c.label} className="flex items-center gap-3">
                  <span className="text-body-sm text-text-secondary flex-1 truncate">{c.label}</span>
                  <div className="h-1 w-24 bg-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-edu-evaluation"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-body-sm font-semibold text-text-primary tnum w-10 text-right">
                    {c.maxScore ? `${c.score}/${c.maxScore}` : `${c.score}%`}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}

        {action ? <div className="pt-2">{action}</div> : null}
      </CardBody>
    </Card>
  );
}