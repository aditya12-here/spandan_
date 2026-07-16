import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton';
import { EmptyState } from '@/core/design-system/components/EmptyState';
import type { ClassroomAnalyticsDTO } from '../api/types';

interface ParticipationChartProps {
  data: ClassroomAnalyticsDTO | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function ParticipationChart({ data, isLoading, isError }: ParticipationChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Participation by Session</CardTitle></CardHeader>
        <CardBody><Skeleton className="h-64 w-full" /></CardBody>
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardHeader><CardTitle>Participation by Session</CardTitle></CardHeader>
        <CardBody><EmptyState title="Unable to load participation data" fillHeight /></CardBody>
      </Card>
    );
  }

  const chartData = data.sessionAnalytics.map((s) => ({
    name: s.title.length > 15 ? s.title.slice(0, 15) + '...' : s.title,
    participation: Math.round(s.participationRate),
  }));

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Participation by Session</CardTitle></CardHeader>
        <CardBody><EmptyState title="No session data yet" fillHeight /></CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Participation by Session</CardTitle></CardHeader>
      <CardBody>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-secondary)" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="var(--color-text-tertiary)" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="var(--color-text-tertiary)" unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface-primary)',
                  border: '1px solid var(--color-border-secondary)',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
                formatter={(value: number) => [`${value}%`, 'Participation']}
              />
              <Bar dataKey="participation" fill="var(--color-analytics-engagement)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
}
