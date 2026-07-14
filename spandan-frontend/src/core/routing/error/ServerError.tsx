import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function ServerError() {
  return (
    <main id="spandan-main-content" tabIndex={-1} className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Server error</CardTitle>
          <CardDescription>
            Something went wrong on our end. The team has been notified.
          </CardDescription>
        </CardHeader>
        <CardBody className="flex gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-body-sm text-text-brand no-underline hover:underline"
          >
            Retry
          </button>
          <Link to="/" className="text-body-sm text-text-secondary no-underline hover:underline">Go home</Link>
        </CardBody>
      </Card>
    </main>
  );
}