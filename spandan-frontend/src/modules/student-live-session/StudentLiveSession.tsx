import { useLiveSession } from './hooks/useLiveSession';
import { useStudentLiveMetrics } from './hooks/useStudentLiveMetrics';
import { useSessionSummary } from './hooks/useSessionSummary';
import { LiveSessionGuard } from './components/LiveSessionGuard';
import { PregameState } from './components/PregameState';
import { LiveQuestionCard } from './components/LiveQuestionCard';
import { LeaderboardLive } from './components/LeaderboardLive';
import { SessionSummaryCard } from './components/SessionSummaryCard';

export function StudentLiveSession() {
  const {
    phase,
    currentQuestion,
    lastAnswerResult,
    leaderboard,
    totalParticipants,
    sessionId,
    userId,
    fullName,
    isConnected,
    isPregame,
    isQuestionActive,
    isSummary,
    showLeaderboard,
  } = useLiveSession();

  const { data: metrics } = useStudentLiveMetrics(sessionId, userId);
  const { data: summary } = useSessionSummary(sessionId);

  function handleExpired() {}

  function handleAnswered() {}

  return (
    <LiveSessionGuard isConnected={isConnected}>
      <div className="max-w-2xl mx-auto px-4 py-6">
        {isPregame && <PregameState fullName={fullName ?? undefined} sessionId={sessionId ?? undefined} />}

        {isQuestionActive && currentQuestion && (
          <LiveQuestionCard
            question={currentQuestion}
            onAnswered={handleAnswered}
            onExpired={handleExpired}
          />
        )}

        {phase === 'idle' && !isPregame && !isQuestionActive && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
            <p className="text-sm text-gray-400 mt-3">Waiting for next question...</p>
          </div>
        )}

        {phase === 'answered' && lastAnswerResult && (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">
              Answer recorded. Waiting for results...
            </p>
          </div>
        )}

        {phase === 'feedback' && lastAnswerResult && !isQuestionActive && (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500">
              Feedback period. Results coming soon...
            </p>
          </div>
        )}

        {showLeaderboard && (
          <LeaderboardLive
            entries={leaderboard}
            currentUserId={userId ?? undefined}
            totalParticipants={totalParticipants}
          />
        )}

        {isSummary && summary && metrics && (
          <SessionSummaryCard
            totalAnswered={summary.totalAnswered}
            totalCorrect={summary.totalCorrect}
            totalIncorrect={summary.totalIncorrect}
            totalTimedOut={summary.totalTimedOut}
            totalScore={metrics.totalScore}
            accuracyPct={metrics.accuracyPct}
            averageResponseTimeSeconds={metrics.averageResponseTimeSeconds}
          />
        )}

        {isSummary && !summary && (
          <div className="flex flex-col items-center justify-center py-12 space-y-2">
            <p className="text-lg font-semibold text-gray-700">Session Complete</p>
            <p className="text-sm text-gray-400">Loading your summary...</p>
          </div>
        )}
      </div>
    </LiveSessionGuard>
  );
}
