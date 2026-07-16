import { RotateCcw } from 'lucide-react';
import type { QuestionType } from '@/modules/teacher-question-generation/api/types';

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'MCQ', label: 'MCQ' },
  { value: 'TRUE_FALSE', label: 'True / False' },
  { value: 'SHORT_ANSWER', label: 'Short Answer' },
];

interface LibraryFilterBarProps {
  selectedType: QuestionType | null;
  dateFrom: string;
  dateTo: string;
  hasActiveFilters: boolean;
  onTypeChange: (type: QuestionType | null) => void;
  onDateRangeChange: (from: string, to: string) => void;
  onReset: () => void;
}

export function LibraryFilterBar({
  selectedType,
  dateFrom,
  dateTo,
  hasActiveFilters,
  onTypeChange,
  onDateRangeChange,
  onReset,
}: LibraryFilterBarProps) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <fieldset>
        <legend className="text-sm font-medium mb-1.5 text-muted-foreground">Type</legend>
        <div className="flex flex-wrap gap-2">
          {QUESTION_TYPES.map((t) => {
            const isActive = selectedType === t.value;
            return (
              <button
                key={t.value}
                onClick={() => onTypeChange(isActive ? null : t.value)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-input hover:border-foreground'
                }`}
                aria-pressed={isActive}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center gap-2">
        <label className="text-sm text-muted-foreground">
          From
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => onDateRangeChange(e.target.value, dateTo)}
            className="ml-1.5 px-2 py-1.5 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>
        <label className="text-sm text-muted-foreground">
          To
          <input
            type="date"
            value={dateTo}
            onChange={(e) => onDateRangeChange(dateFrom, e.target.value)}
            className="ml-1.5 px-2 py-1.5 text-xs border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>
      </div>

      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset filters
        </button>
      )}
    </div>
  );
}
