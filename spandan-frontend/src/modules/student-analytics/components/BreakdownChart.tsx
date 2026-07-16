import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { ChartSkeleton } from './SkeletonGrid';

interface BreakdownChartProps {
  quickCorrectPercent: number | null;
  lateCorrectPercent: number | null;
  quickIncorrectPercent: number | null;
  lateIncorrectPercent: number | null;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

export function BreakdownChart({
  quickCorrectPercent,
  lateCorrectPercent,
  quickIncorrectPercent,
  lateIncorrectPercent,
  isLoading,
  error,
  onRetry,
}: BreakdownChartProps) {
  const chartData = useMemo(() => {
    if (
      quickCorrectPercent === null ||
      lateCorrectPercent === null ||
      quickIncorrectPercent === null ||
      lateIncorrectPercent === null
    ) {
      return null;
    }
    return [
      {
        name: 'Correct',
        Quick: quickCorrectPercent,
        Late: lateCorrectPercent,
      },
      {
        name: 'Incorrect',
        Quick: quickIncorrectPercent,
        Late: lateIncorrectPercent,
      },
    ];
  }, [quickCorrectPercent, lateCorrectPercent, quickIncorrectPercent, lateIncorrectPercent]);

  if (isLoading) return <ChartSkeleton />;

  if (error) {
    return <ErrorBanner title="Failed to load breakdown data" retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined} />;
  }

  if (!chartData) {
    return (
      <EmptyState
        title="Breakdown not available"
        description="Response time breakdown data will appear after more sessions"
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Response Time Breakdown</h3>
      <div className="h-64" role="img" aria-label="Bar chart showing quick versus late correct and incorrect responses">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#9ca3af' }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: '#9ca3af' }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              }}
            />
            <Legend />
            <Bar dataKey="Quick" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Late" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
