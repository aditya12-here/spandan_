import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton';
import { EmptyState } from '@/core/design-system/components/EmptyState';
import type { DistributionDTO } from '../api/types';

interface ParticipationDistributionChartProps {
  data: DistributionDTO | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function ParticipationDistributionChart({ data, isLoading, isError }: ParticipationDistributionChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Participation Distribution</CardTitle></CardHeader>
        <CardBody><Skeleton className="h-48 w-full" /></CardBody>
      </Card>
    );
  }

  if (isError || !data || data.participation.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>Participation Distribution</CardTitle></CardHeader>
        <CardBody><EmptyState title="No distribution data" fillHeight /></CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Participation Distribution</CardTitle></CardHeader>
      <CardBody>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.participation} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-secondary)" />
              <XAxis dataKey="range" tick={{ fontSize: 12 }} stroke="var(--color-text-tertiary)" />
              <YAxis tick={{ fontSize: 12 }} stroke="var(--color-text-tertiary)" unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface-primary)',
                  border: '1px solid var(--color-border-secondary)',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
                formatter={(value: number) => [`${value}%`, 'Students']}
              />
              <Bar dataKey="percentage" fill="var(--color-analytics-engagement)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardBody>
    </Card>
  );
}
