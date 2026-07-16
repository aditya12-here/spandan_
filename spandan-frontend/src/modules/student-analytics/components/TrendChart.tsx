import { useMemo } from 'react';
import {
  LineChart,
  Line,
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
import type { StudentTrendPoint } from '../types';

interface TrendChartProps {
  data: StudentTrendPoint[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

export function TrendChart({ data, isLoading, error, onRetry }: TrendChartProps) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.map((point) => ({
      date: point.date,
      Accuracy: point.accuracy,
      Participation: point.participation,
    }));
  }, [data]);

  if (isLoading) return <ChartSkeleton />;

  if (error) {
    return <ErrorBanner title="Failed to load trend data" retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined} />;
  }

  if (chartData.length === 0) {
    return (
      <EmptyState
        title="No trend data yet"
        description="Complete more sessions to see your performance trends"
      />
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Performance Trends</h3>
      <div className="h-64" role="img" aria-label="Line chart showing accuracy and participation trends over time">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="date"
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
            <Line
              type="monotone"
              dataKey="Accuracy"
              stroke="#6366f1"
              strokeWidth={2}
              dot={{ r: 3, fill: '#6366f1' }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              dataKey="Participation"
              stroke="#22c55e"
              strokeWidth={2}
              dot={{ r: 3, fill: '#22c55e' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
