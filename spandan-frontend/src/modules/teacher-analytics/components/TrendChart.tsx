import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton';
import { EmptyState } from '@/core/design-system/components/EmptyState';
import { parseIsoDate, formatDate } from '@/core/utils/date';
import type { TrendDTO } from '../api/types';

interface TrendChartProps {
  data: TrendDTO[] | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function TrendChart({ data, isLoading, isError }: TrendChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Trends Over Time</CardTitle></CardHeader>
        <CardBody><Skeleton className="h-72 w-full" /></CardBody>
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader><CardTitle>Trends Over Time</CardTitle></CardHeader>
        <CardBody><EmptyState title="Unable to load trend data" fillHeight /></CardBody>
      </Card>
    );
  }

  const chartData = data.map((d) => {
    const parsed = parseIsoDate(d.date);
    return {
      date: parsed ? formatDate(parsed, { dateStyle: 'short' }) : d.date,
      accuracy: Math.round(d.averageAccuracy),
      participation: Math.round(d.participationRate),
      sessions: d.sessionCount,
    };
  });

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Trends Over Time</CardTitle></CardHeader>
        <CardBody><EmptyState title="No trend data available" fillHeight /></CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Trends Over Time</CardTitle></CardHeader>
      <CardBody>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-secondary)" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="var(--color-text-tertiary)" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="var(--color-text-tertiary)" unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface-primary)',
                  border: '1px solid var(--color-border-secondary)',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="accuracy"
                name="Accuracy"
                stroke="var(--color-analytics-accuracy)"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="participation"
                name="Participation"
                stroke="var(--color-analytics-engagement)"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
}
