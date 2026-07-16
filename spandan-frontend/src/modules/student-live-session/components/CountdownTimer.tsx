interface CountdownTimerProps {
  remaining: number;
  total: number;
  isExpired: boolean;
}

export function CountdownTimer({ remaining, total, isExpired }: CountdownTimerProps) {
  const pct = total > 0 ? (remaining / total) * 100 : 0;

  const colorClass =
    isExpired
      ? 'bg-red-500'
      : remaining <= 5
        ? 'bg-red-400'
        : remaining <= 15
          ? 'bg-amber-400'
          : 'bg-emerald-500';

  const textColorClass =
    isExpired
      ? 'text-red-600'
      : remaining <= 5
        ? 'text-red-500'
        : remaining <= 15
          ? 'text-amber-600'
          : 'text-emerald-600';

  return (
    <div className="w-full space-y-1">
      <div className="flex justify-between items-center">
        <span className={`text-xs font-semibold ${textColorClass}`}>
          {isExpired ? 'Time expired' : `${remaining}s remaining`}
        </span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${colorClass}`}
          style={{ width: `${Math.max(0, pct)}%` }}
        />
      </div>
    </div>
  );
}
