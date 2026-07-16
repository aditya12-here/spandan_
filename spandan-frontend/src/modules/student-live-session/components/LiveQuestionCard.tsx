import { useState, useMemo } from 'react';
import { QuestionData, AnswerResultData } from '../hooks/useLiveSession';
import { useLiveSessionTimer } from '../hooks/useLiveSessionTimer';
import { useSubmitAnswer } from '../hooks/useSubmitAnswer';
import { CountdownTimer } from './CountdownTimer';
import { AnswerOption } from './AnswerOption';
import { AnswerFeedbackOverlay } from './AnswerFeedbackOverlay';

interface LiveQuestionCardProps {
  question: QuestionData;
  onAnswered: (result: AnswerResultData) => void;
  onExpired: () => void;
}

export function LiveQuestionCard({ question, onAnswered, onExpired }: LiveQuestionCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [answerResult, setAnswerResult] = useState<AnswerResultData | null>(null);
  const { submitAnswer } = useSubmitAnswer();

  const { remaining, isExpired } = useLiveSessionTimer(question.timeLimitSeconds, () => {
    setRevealed(true);
    onExpired();
  });

  const isCorrectAnswer = useMemo(() => {
    if (!answerResult) return false;
    return answerResult.isCorrect;
  }, [answerResult]);

  function handleSelect(id: string) {
    if (submitted || isExpired) return;
    setSelectedId(id);
    setSubmitted(true);

    const key = submitAnswer(question.quizId, question.questionId, id);
    if (key !== null) {
      const fakeResult: AnswerResultData = {
        questionId: question.questionId,
        selectedAnswer: id,
        correctAnswer: '',
        isCorrect: false,
        pointsAwarded: 0,
        totalScore: 0,
        correctStreak: 0,
        responseTimeMs: (question.timeLimitSeconds - remaining) * 1000,
      };
      setAnswerResult(fakeResult);
      onAnswered(fakeResult);
    }
  }

  if (answerResult && revealed) {
    return <AnswerFeedbackOverlay result={answerResult} />;
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">
          Question
        </p>
        <p className="text-lg font-semibold text-gray-900">{question.questionText}</p>
      </div>

      <CountdownTimer
        remaining={remaining}
        total={question.timeLimitSeconds}
        isExpired={isExpired}
      />

      <div className="space-y-2">
        {question.options.map((option, idx) => {
          const optionIsCorrect = revealed && isCorrectAnswer && selectedId === option.id;
          const optionIsIncorrect = revealed && !isCorrectAnswer && selectedId === option.id;

          return (
            <AnswerOption
              key={option.id}
              id={option.id}
              text={option.text}
              index={idx}
              selected={selectedId === option.id}
              disabled={submitted || isExpired}
              revealed={revealed}
              isCorrect={optionIsCorrect}
              isIncorrect={optionIsIncorrect}
              onSelect={handleSelect}
            />
          );
        })}
      </div>
    </div>
  );
}
