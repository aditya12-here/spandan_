import { Card, CardBody, CardHeader, CardTitle, CardDescription } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import type { QuestionEditorFormValues } from '../types';

const TYPE_LABELS: Record<string, string> = {
  MCQ: 'Multiple Choice',
  TRUE_FALSE: 'True / False',
  SHORT_ANSWER: 'Short Answer',
};

interface QuestionPreviewProps {
  values: QuestionEditorFormValues;
}

export function QuestionPreview({ values }: QuestionPreviewProps) {
  const { questionText, questionType, options, correctAnswer } = values;

  if (!questionText) {
    return (
      <Card>
        <CardBody>
          <p className="text-body-sm text-text-secondary m-0">
            Enter a question statement to see a preview.
          </p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Preview</CardTitle>
          <CardDescription>The question will appear as shown below.</CardDescription>
        </div>
        <Badge variant="info">{TYPE_LABELS[questionType] ?? questionType}</Badge>
      </CardHeader>
      <CardBody>
        <p className="text-body font-medium text-text-primary mb-4">{questionText}</p>

        {questionType === 'MCQ' && options.length === 4 && (
          <div className="space-y-2">
            {['A', 'B', 'C', 'D'].map((label, idx) => (
              <div
                key={label}
                className={`flex items-center gap-3 p-3 rounded-md border ${
                  correctAnswer === label
                    ? 'border-feedback-success bg-feedback-success/5'
                    : 'border-border-subtle'
                }`}
              >
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-subtle text-body-sm font-medium text-text-secondary">
                  {label}
                </span>
                <span className="text-body text-text-primary">{options[idx]}</span>
                {correctAnswer === label && (
                  <Badge variant="success" className="ml-auto">Correct</Badge>
                )}
              </div>
            ))}
          </div>
        )}

        {questionType === 'TRUE_FALSE' && (
          <div className="space-y-2">
            {['true', 'false'].map((val) => (
              <div
                key={val}
                className={`flex items-center gap-3 p-3 rounded-md border ${
                  correctAnswer === val
                    ? 'border-feedback-success bg-feedback-success/5'
                    : 'border-border-subtle'
                }`}
              >
                <span className="text-body text-text-primary capitalize">{val}</span>
                {correctAnswer === val && (
                  <Badge variant="success" className="ml-auto">Correct</Badge>
                )}
              </div>
            ))}
          </div>
        )}

        {questionType === 'SHORT_ANSWER' && correctAnswer && (
          <div className="flex items-center gap-3 p-3 rounded-md border border-border-subtle">
            <span className="text-body-sm text-text-secondary">Expected answer:</span>
            <span className="text-body font-medium text-text-primary">{correctAnswer}</span>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
