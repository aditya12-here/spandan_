interface SessionSummaryCardProps {
  totalAnswered: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalTimedOut: number;
  totalScore: number;
  accuracyPct: number;
  averageResponseTimeSeconds: number;
}

export function SessionSummaryCard({
  totalAnswered,
  totalCorrect,
  totalIncorrect,
  totalTimedOut,
  totalScore,
  accuracyPct,
  averageResponseTimeSeconds,
}: SessionSummaryCardProps) {
  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-3xl font-bold text-gray-900">{totalScore}</p>
        <p className="text-sm text-gray-500">Total Score</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-emerald-50 rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-emerald-700">{totalCorrect}</p>
          <p className="text-xs text-emerald-600">Correct</p>
        </div>
        <div className="bg-red-50 rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-red-700">{totalIncorrect}</p>
          <p className="text-xs text-red-600">Incorrect</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-gray-700">{totalAnswered}</p>
          <p className="text-xs text-gray-500">Answered</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center">
          <p className="text-lg font-bold text-gray-700">{totalTimedOut}</p>
          <p className="text-xs text-gray-500">Timed Out</p>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-gray-100">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Accuracy</span>
          <span className="font-semibold text-gray-800">{accuracyPct.toFixed(1)}%</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Avg response time</span>
          <span className="font-semibold text-gray-800">{averageResponseTimeSeconds.toFixed(1)}s</span>
        </div>
      </div>
    </div>
  );
}
