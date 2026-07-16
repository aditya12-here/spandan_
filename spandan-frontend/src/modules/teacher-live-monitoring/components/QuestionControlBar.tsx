import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { Play, Square, SkipForward, Lock } from 'lucide-react';
import { useQuestionControl } from '../hooks/useQuestionControl';
import { useCurrentQuestion } from '@/modules/teacher/api';
import { useTeacherSession } from '@/modules/teacher/hooks/useTeacherSession';

interface QuestionControlBarProps {
  sessionId: string;
}

export function QuestionControlBar({ sessionId }: QuestionControlBarProps) {
  const { data: currentQuestion, isLoading } = useCurrentQuestion(sessionId);
  const { canControl, showQuestion, closeQuestion, advanceQuestion, isShowing, isClosing, isAdvancing } = useQuestionControl(sessionId);
  const { role } = useTeacherSession();
  const isTeacher = role === 'TEACHER';

  if (isLoading) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Question Control</CardTitle>
          {!canControl && (
            <span className="text-body-xs text-text-tertiary flex items-center gap-1">
              <Lock size={12} aria-hidden="true" />
              {isTeacher ? 'Read-only (admin only)' : 'No permission'}
            </span>
          )}
        </div>
        <CardDescription>
          {currentQuestion
            ? `Question ${currentQuestion.index + 1} of ${currentQuestion.total}`
            : 'No active question'}
        </CardDescription>
      </CardHeader>
      <CardBody className="p-4">
        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="sm"
            disabled={!canControl || !currentQuestion}
            loading={isShowing}
            onClick={() => currentQuestion && showQuestion(currentQuestion.questionId)}
          >
            <Play size={14} className="mr-1" aria-hidden="true" />
            Show
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!canControl || !currentQuestion}
            loading={isClosing}
            onClick={() => currentQuestion && closeQuestion(currentQuestion.questionId)}
          >
            <Square size={14} className="mr-1" aria-hidden="true" />
            Close
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!canControl}
            loading={isAdvancing}
            onClick={advanceQuestion}
          >
            <SkipForward size={14} className="mr-1" aria-hidden="true" />
            Advance
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
