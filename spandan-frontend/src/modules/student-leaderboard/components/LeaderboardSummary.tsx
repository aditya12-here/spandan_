import { Trophy, Users, Target } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';

interface LeaderboardSummaryProps {
  rank: number | null;
  score: number | null;
  totalParticipants: number | null;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
      <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export function LeaderboardSummary({
  rank,
  score,
  totalParticipants,
  isLoading,
  error,
  onRetry,
}: LeaderboardSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorBanner
        title="Failed to load leaderboard summary"
        retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <SummaryCard
        icon={<Trophy className="w-5 h-5" />}
        label="Your Rank"
        value={rank !== null ? `#${rank}` : '—'}
      />
      <SummaryCard
        icon={<Target className="w-5 h-5" />}
        label="Your Score"
        value={score !== null ? `${score}` : '—'}
      />
      <SummaryCard
        icon={<Users className="w-5 h-5" />}
        label="Participants"
        value={totalParticipants !== null ? `${totalParticipants}` : '—'}
      />
    </div>
  );
}
