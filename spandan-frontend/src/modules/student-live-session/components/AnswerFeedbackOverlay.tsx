import { CheckCircle, XCircle } from 'lucide-react';
import { AnswerResultData } from '../hooks/useLiveSession';

interface AnswerFeedbackOverlayProps {
  result: AnswerResultData;
  onDismiss?: () => void;
}

export function AnswerFeedbackOverlay({ result, onDismiss }: AnswerFeedbackOverlayProps) {
  const isCorrect = result.isCorrect;

  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-4">
      {isCorrect ? (
        <CheckCircle className="w-16 h-16 text-emerald-500" />
      ) : (
        <XCircle className="w-16 h-16 text-red-500" />
      )}
      <p className={`text-xl font-bold ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
        {isCorrect ? 'Correct!' : 'Incorrect'}
      </p>
      <div className="text-center space-y-1 text-sm text-gray-600">
        <p>Points awarded: <span className="font-semibold">+{result.pointsAwarded}</span></p>
        <p>Total score: <span className="font-semibold">{result.totalScore}</span></p>
        {result.correctStreak > 1 && (
          <p>Streak: <span className="font-semibold">{result.correctStreak} 🔥</span></p>
        )}
        <p className="text-xs text-gray-400">
          Response time: {(result.responseTimeMs / 1000).toFixed(1)}s
        </p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="mt-2 text-sm text-indigo-600 hover:text-indigo-800 underline"
        >
          Continue
        </button>
      )}
    </div>
  );
}
