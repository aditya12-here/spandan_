import type { ReactNode } from 'react';
import { Card, CardBody } from '@/core/design-system/components/Card';
import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import { InlineError } from '@/core/design-system/components/ErrorBanner/ErrorBanner';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function StatCard({ label, value, icon, trend, loading, error, onRetry }: StatCardProps) {
  if (error) {
    return (
      <Card className="flex flex-col gap-2" padded={false}>
        <CardBody className="p-4">
          <InlineError message={error} />
          {onRetry && (
            <button
              onClick={onRetry}
              className="text-body-sm text-brand-primary hover:underline mt-1 bg-transparent border-none cursor-pointer p-0"
            >
              Retry
            </button>
          )}
        </CardBody>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card padded={false}>
        <CardBody className="p-4 flex flex-col gap-2" aria-busy="true">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-16" />
        </CardBody>
      </Card>
    );
  }

  return (
    <Card padded={false}>
      <CardBody className="p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-body-sm text-text-secondary m-0">{label}</span>
          {icon && <span className="text-text-tertiary" aria-hidden="true">{icon}</span>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-h3 font-semibold text-text-primary m-0">{value}</span>
          {trend === 'up' && <span className="text-body-sm text-feedback-success" aria-label="increasing">↑</span>}
          {trend === 'down' && <span className="text-body-sm text-feedback-error" aria-label="decreasing">↓</span>}
          {trend === 'neutral' && <span className="text-body-sm text-text-tertiary" aria-label="stable">→</span>}
        </div>
      </CardBody>
    </Card>
  );
}
