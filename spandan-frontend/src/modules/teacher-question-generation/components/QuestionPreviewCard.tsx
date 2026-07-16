import { Badge } from '@/core/design-system/components/Badge';
import { Button } from '@/core/design-system/components/Button';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/core/design-system/components/Card';
import type { GeneratedQuestionDTO, LocalDraft } from '../api/types';

const typeLabels = {
  MCQ: 'Multiple Choice',
  TRUE_FALSE: 'True / False',
  SHORT_ANSWER: 'Short Answer',
};

const difficultyVariant: Record<string, 'success' | 'warning' | 'error'> = {
  EASY: 'success',
  MEDIUM: 'warning',
  HARD: 'error',
};

interface QuestionPreviewCardProps {
  question: GeneratedQuestionDTO;
  draft?: LocalDraft;
  onEdit: (question: GeneratedQuestionDTO) => void;
}

export function QuestionPreviewCard({
  question,
  draft,
  onEdit,
}: QuestionPreviewCardProps) {
  const display = draft ?? question;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Q{question.questionSequence}</CardTitle>
          <div className="flex gap-2">
            <Badge variant={difficultyVariant[question.difficulty]}>
              {question.difficulty}
            </Badge>
            <Badge variant="neutral">
              {typeLabels[question.questionType]}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardBody>
        <p className="mb-3 whitespace-pre-wrap text-sm text-text-primary">
          {display.questionText}
        </p>
        {display.options && (
          <ul className="space-y-1">
            {Object.entries(display.options).map(([key, value]) => (
              <li
                key={key}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  key === display.correctAnswer
                    ? 'bg-surface-success text-text-success'
                    : 'bg-surface text-text-secondary'
                }`}
              >
                <span className="font-medium">{key}.</span> {value}
                {key === display.correctAnswer && (
                  <span className="ml-2 text-xs">(correct)</span>
                )}
              </li>
            ))}
          </ul>
        )}
        {question.questionType === 'TRUE_FALSE' && (
          <p className="text-sm text-text-secondary">
            Answer:{' '}
            <span className="font-medium text-text-primary">
              {display.correctAnswer}
            </span>
          </p>
        )}
      </CardBody>
      <CardFooter>
        <Button variant="outline" size="sm" onClick={() => onEdit(question)}>
          Edit
        </Button>
      </CardFooter>
    </Card>
  );
}
