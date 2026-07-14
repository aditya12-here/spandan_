import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

/**
 * NotFound (404) — public route.
 */
export function NotFound() {
  return (
    <main id="spandan-main-content" tabIndex={-1} className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Page not found</CardTitle>
          <CardDescription>
            The path you visited doesn&rsquo;t exist or has moved.
          </CardDescription>
        </CardHeader>
        <CardBody className="flex gap-2">
          <Link to="/" className="text-body-sm text-text-brand no-underline hover:underline">Go home</Link>
        </CardBody>
      </Card>
    </main>
  );
}