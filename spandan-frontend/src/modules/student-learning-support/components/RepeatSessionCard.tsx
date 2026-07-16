import { Calendar, Clock } from 'lucide-react';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import type { RepeatSessionDTO } from '../types';

interface RepeatSessionCardProps {
  data: RepeatSessionDTO | undefined | null;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

const STATUS_LABELS: Record<RepeatSessionDTO['status'], string> = {
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_COLORS: Record<RepeatSessionDTO['status'], string> = {
  scheduled: 'text-blue-600 bg-blue-50',
  completed: 'text-green-600 bg-green-50',
  cancelled: 'text-gray-500 bg-gray-100',
};

export function RepeatSessionCard({ data, isLoading, error, onRetry }: RepeatSessionCardProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Repeat Session</h2>
        <CardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Repeat Session</h2>
        <ErrorBanner
          title="Failed to load repeat session info"
          retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined}
        />
      </section>
    );
  }

  if (!data) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">Repeat Session</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span>Original: {new Date(data.originalDate).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>Repeat: {new Date(data.repeatDate).toLocaleDateString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[data.status]}`}>
            {STATUS_LABELS[data.status]}
          </span>
        </div>
        {data.notes && (
          <p className="text-sm text-gray-500">{data.notes}</p>
        )}
      </div>
    </section>
  );
}
