import { Card, CardHeader, CardBody, CardDescription, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';
import { Link } from 'react-router-dom';
import { RefreshCw, Home, AlertTriangle } from 'lucide-react';

interface AdminWorkspaceErrorFallbackProps {
  error?: Error | null;
  onReset?: () => void;
}

export function AdminWorkspaceErrorFallback({ error, onReset }: AdminWorkspaceErrorFallbackProps) {
  const handleReset = () => {
    if (onReset) onReset();
    else window.location.reload();
  };

  return (
    <main className="min-h-[60vh] flex items-center justify-center p-6" role="alert" aria-live="assertive">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Something went wrong</CardTitle>
          <CardDescription>The admin workspace failed to load.</CardDescription>
        </CardHeader>
        <CardBody className="flex flex-col gap-4">
          {error && (
            <div className="flex items-center gap-3 text-feedback-error bg-feedback-error-bg p-4 rounded-lg">
              <AlertTriangle size={24} aria-hidden="true" />
              <pre className="text-body-sm flex-1 overflow-auto">{error.message}</pre>
            </div>
          )}
          <div className="flex gap-3">
            <Button variant="primary" onClick={handleReset} className="flex-1">
              <RefreshCw size={16} className="mr-2" aria-hidden="true" />
              Try again
            </Button>
            <Link to="/admin/dashboard" className="flex-1">
              <Button variant="secondary" className="w-full">
                <Home size={16} className="mr-2" aria-hidden="true" />
                Back to dashboard
              </Button>
            </Link>
          </div>
        </CardBody>
      </Card>
    </main>
  );
}