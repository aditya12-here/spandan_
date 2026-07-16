import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';

interface TeacherWorkspaceErrorFallbackProps {
  error?: Error | null;
  onReset?: () => void;
}

export function TeacherWorkspaceErrorFallback({
  error,
  onReset,
}: TeacherWorkspaceErrorFallbackProps): ReactElement {
  const navigate = useNavigate();
  const handleReset = () => {
    if (onReset) onReset();
    else window.location.reload();
  };

  return (
    <main
      className="min-h-[60vh] flex items-center justify-center p-6"
      role="alert"
      aria-live="assertive"
    >
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>This teacher page failed to load</CardTitle>
          <CardDescription>
            {error?.message ?? 'An unexpected error occurred.'}
          </CardDescription>
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          <p className="text-body-sm text-text-secondary m-0">
            You can try again, or go back to the teacher dashboard and continue from there.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleReset}>Try again</Button>
            <Button variant="outline" onClick={() => navigate('/teacher/dashboard')}>
              Back to dashboard
            </Button>
          </div>
        </CardBody>
      </Card>
    </main>
  );
}
