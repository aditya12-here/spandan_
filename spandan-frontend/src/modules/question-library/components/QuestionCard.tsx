import { CheckSquare, Square, Trash2, Share2 } from 'lucide-react';
import type { QuestionLibraryItem } from '@/modules/publish-quiz/types';

const TYPE_LABELS: Record<string, string> = {
  MCQ: 'MCQ',
  TRUE_FALSE: 'T/F',
  SHORT_ANSWER: 'SA',
};

const TYPE_VARIANTS: Record<string, string> = {
  MCQ: 'bg-blue-100 text-blue-800',
  TRUE_FALSE: 'bg-green-100 text-green-800',
  SHORT_ANSWER: 'bg-amber-100 text-amber-800',
};

interface QuestionCardProps {
  question: QuestionLibraryItem;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onReuse: (id: string) => void;
  onDelete: (id: string) => void;
}

export function QuestionCard({
  question,
  isSelected,
  onToggleSelect,
  onReuse,
  onDelete,
}: QuestionCardProps) {
  const typeLabel = TYPE_LABELS[question.questionType] ?? question.questionType;
  const typeVariant = TYPE_VARIANTS[question.questionType] ?? 'bg-gray-100 text-gray-800';

  return (
    <div
      className={`relative rounded-lg border p-4 transition-colors ${
        isSelected ? 'border-primary bg-primary/5' : 'border-input bg-card hover:border-muted-foreground/30'
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggleSelect(question.id)}
          className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground"
          aria-label={isSelected ? `Deselect ${question.questionText}` : `Select ${question.questionText}`}
          aria-checked={isSelected}
          role="checkbox"
        >
          {isSelected ? (
            <CheckSquare className="w-5 h-5 text-primary" />
          ) : (
            <Square className="w-5 h-5" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{question.questionText}</p>

          <div className="flex items-center gap-2 mt-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${typeVariant}`}>
              {typeLabel}
            </span>
            <span className="text-xs text-muted-foreground">
              Created {new Date(question.createdAt).toLocaleDateString()}
            </span>
          </div>

          <p className="text-xs text-muted-foreground mt-1.5 truncate">
            Correct: {question.correctAnswer}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
        <button
          onClick={() => onReuse(question.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" />
          Reuse
        </button>
        <button
          onClick={() => onDelete(question.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md text-destructive hover:bg-destructive/10 border border-destructive/30 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
}
