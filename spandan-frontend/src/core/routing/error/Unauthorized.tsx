import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function Unauthorized() {
  return (
    <main id="spandan-main-content" tabIndex={-1} className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Not authorized</CardTitle>
          <CardDescription>
            Your role doesn&rsquo;t have access to this area.
          </CardDescription>
        </CardHeader>
        <CardBody className="flex gap-2">
          <Link to="/" className="text-body-sm text-text-brand no-underline hover:underline">Go home</Link>
        </CardBody>
      </Card>
    </main>
  );
}