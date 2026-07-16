import { Trophy, User } from 'lucide-react';
import { LeaderboardEntry } from '../hooks/useLiveSession';

interface LeaderboardLiveProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  totalParticipants: number;
}

const RANK_COLORS: Record<number, string> = {
  1: 'text-yellow-500',
  2: 'text-gray-400',
  3: 'text-amber-700',
};

export function LeaderboardLive({ entries, currentUserId, totalParticipants }: LeaderboardLiveProps) {
  if (entries.length === 0) return null;

  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h3 className="text-sm font-semibold text-gray-700">Leaderboard</h3>
        </div>
        <span className="text-xs text-gray-400">{totalParticipants} participants</span>
      </div>

      {topThree.length > 0 && (
        <div className="flex justify-center gap-3 mb-4">
          {topThree.map((entry) => {
            const isCurrentUser = entry.userId === currentUserId;
            return (
              <div
                key={entry.userId}
                className={`flex flex-col items-center p-3 rounded-xl border-2 min-w-[80px] ${
                  isCurrentUser ? 'border-indigo-400 bg-indigo-50' : 'border-gray-100 bg-white'
                }`}
              >
                <span className={`text-xl font-bold ${RANK_COLORS[entry.rank] ?? 'text-gray-500'}`}>
                  {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                </span>
                <span className="text-xs font-medium text-gray-700 mt-1 truncate max-w-[60px] text-center">
                  {entry.studentName}
                </span>
                <span className="text-sm font-bold text-gray-900">{entry.score}</span>
                {isCurrentUser && <span className="text-[10px] text-indigo-500 font-semibold">You</span>}
              </div>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <div className="space-y-1">
          {rest.map((entry) => {
            const isCurrentUser = entry.userId === currentUserId;
            return (
              <div
                key={entry.userId}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
                  isCurrentUser ? 'bg-indigo-50 border border-indigo-200' : 'bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-400 w-6">#{entry.rank}</span>
                  {entry.avatarUrl ? (
                    <img src={entry.avatarUrl} alt="" className="w-5 h-5 rounded-full" />
                  ) : (
                    <User className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-gray-700">{entry.studentName}</span>
                  {isCurrentUser && <span className="text-[10px] text-indigo-500 font-semibold">You</span>}
                </div>
                <span className="font-semibold text-gray-800">{entry.score}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
