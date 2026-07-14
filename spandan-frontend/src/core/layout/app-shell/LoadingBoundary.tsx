import type { ReactNode } from 'react';
import { Spinner } from '@/core/design-system/components/Spinner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { Button } from '@/core/design-system/components/Button';

interface LoadingBoundaryProps {
  isLoading?: boolean;
  isEmpty?: boolean;
  error?: Error | null;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: ReactNode;
  onRetry?: () => void;
  children: ReactNode;
}

/**
 * LoadingBoundary — wraps content in skeleton/empty/error states.
 *
 * Reads three flags (isLoading, isEmpty, error) and renders the matching
 * fallback. Order of precedence: error → loading → empty → children.
 */
export function LoadingBoundary({
  isLoading,
  isEmpty,
  error,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'There is no data to show.',
  emptyIcon,
  emptyAction,
  onRetry,
  children,
}: LoadingBoundaryProps) {
  if (error) {
    return (
      <ErrorBanner
        title="Could not load this content"
        description={error.message || 'An unexpected error occurred.'}
        retry={onRetry ? <Button size="sm" onClick={onRetry}>Retry</Button> : undefined}
      />
    );
  }

  if (isLoading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading"
        className="flex items-center justify-center p-12"
      >
        <Spinner size="lg" label="Loading" />
      </div>
    );
  }

  if (isEmpty) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return <>{children}</>;
}
