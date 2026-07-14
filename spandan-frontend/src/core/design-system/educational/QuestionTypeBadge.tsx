import type { LucideIcon } from 'lucide-react';
import { CheckCircle2, ListChecks, ToggleLeft, FileText } from 'lucide-react';
import { Badge } from '@/core/design-system/components/Badge';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * QuestionTypeBadge — semantic chip for question type.
 *
 * Maps each question type to a domain-meaningful color and a lucide icon.
 * Used in question review queue, question library, student report cards.
 */
export type QuestionType = 'mcq' | 'multi-select' | 'true-false' | 'short-answer' | 'long-answer';

type BadgeVariant = 'brand' | 'success' | 'warning' | 'neutral' | 'info';

interface QuestionTypeConfig {
  label: string;
  variant: BadgeVariant;
  Icon: LucideIcon;
}

const questionTypeConfig: Record<QuestionType, QuestionTypeConfig> = {
  mcq: { label: 'MCQ', variant: 'brand', Icon: CheckCircle2 },
  'multi-select': { label: 'Multi-select', variant: 'info', Icon: ListChecks },
  'true-false': { label: 'True/False', variant: 'success', Icon: ToggleLeft },
  'short-answer': { label: 'Short answer', variant: 'warning', Icon: FileText },
  'long-answer': { label: 'Long answer', variant: 'neutral', Icon: FileText },
};

export interface QuestionTypeBadgeProps {
  type: QuestionType;
  label?: string;
  hideIcon?: boolean;
  className?: string;
}

export function QuestionTypeBadge({
  type,
  label,
  hideIcon = false,
  className,
}: QuestionTypeBadgeProps) {
  const cfg = questionTypeConfig[type];
  const Icon = cfg.Icon;
  return (
    <Badge variant={cfg.variant} className={cn(hideIcon && 'pl-1.5', className)}>
      {!hideIcon && <Icon className="h-3 w-3" aria-hidden="true" />}
      {label ?? cfg.label}
    </Badge>
  );
}