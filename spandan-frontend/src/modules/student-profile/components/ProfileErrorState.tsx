import { Button } from '@/core/design-system/components/Button';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';

interface ProfileErrorStateProps {
  onRetry?: () => void;
}

export function ProfileErrorState({ onRetry }: ProfileErrorStateProps) {
  return (
    <ErrorBanner
      variant="server"
      title="Unable to load your profile"
      description="Please try again."
      retry={onRetry ? <Button onClick={onRetry}>Retry</Button> : undefined}
    />
  );
}
