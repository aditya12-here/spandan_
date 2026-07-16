import { ArrowUp, ArrowDown, Minus, Users } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { SkeletonGrid } from './SkeletonGrid';
import { formatPercent, formatResponseTime, formatDiff } from '../utils/formatters';
import type { ClassComparisonData } from '../types';

interface ComparisonSectionProps {
  data: ClassComparisonData | null;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

function DiffIndicator({ value }: { value: number }) {
  if (Math.abs(value) < 0.5) {
    return <Minus className="w-4 h-4 text-gray-400" />;
  }
  if (value > 0) {
    return <ArrowUp className="w-4 h-4 text-emerald-500" />;
  }
  return <ArrowDown className="w-4 h-4 text-red-500" />;
}

function ComparisonRow({
  label,
  studentValue,
  classValue,
  diff,
  formatter,
}: {
  label: string;
  studentValue: number;
  classValue: number;
  diff: number;
  formatter: (v: number) => string;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
      <span className="text-sm text-gray-600">{label}</span>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <span className="text-sm font-semibold text-gray-900">{formatter(studentValue)}</span>
          <span className="text-xs text-gray-400 ml-1">You</span>
        </div>
        <div className="w-0.5 h-6 bg-gray-200" />
        <div className="text-right">
          <span className="text-sm font-semibold text-gray-500">{formatter(classValue)}</span>
          <span className="text-xs text-gray-400 ml-1">Class</span>
        </div>
        <div className="flex items-center gap-1 w-16 justify-end">
          <DiffIndicator value={diff} />
          <span className={`text-xs font-medium ${diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-red-500' : 'text-gray-400'}`}>
            {formatDiff(diff)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ComparisonSection({
  data,
  isLoading,
  error,
  onRetry,
}: ComparisonSectionProps) {
  if (isLoading) return <SkeletonGrid count={1} />;

  if (error) {
    return <ErrorBanner title="Failed to load comparison data" retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined} />;
  }

  if (!data) {
    return (
      <EmptyState
        title="No comparison data"
        description="Class average comparison will appear once there are enough participants"
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-gray-400" />
          <h3 className="text-sm font-semibold text-gray-700">vs Class Average</h3>
        </div>
        {data.percentileRank !== null && (
          <span className="text-xs text-gray-400">
            Top {100 - data.percentileRank}%
          </span>
        )}
      </div>

      <div>
        <ComparisonRow
          label="Accuracy"
          studentValue={data.studentAccuracy}
          classValue={data.classAccuracy}
          diff={data.diffAccuracy}
          formatter={formatPercent}
        />
        <ComparisonRow
          label="Participation"
          studentValue={data.studentParticipation}
          classValue={data.classParticipation}
          diff={data.diffParticipation}
          formatter={formatPercent}
        />
        <ComparisonRow
          label="Response Time"
          studentValue={data.studentResponseTime}
          classValue={data.classResponseTime}
          diff={data.diffResponseTime}
          formatter={formatResponseTime}
        />
      </div>
    </div>
  );
}
