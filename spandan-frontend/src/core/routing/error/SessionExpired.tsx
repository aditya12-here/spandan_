import { Link } from 'react-router-dom';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function SessionExpired() {
  return (
    <main id="spandan-main-content" tabIndex={-1} className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Your session has ended</CardTitle>
          <CardDescription>
            For your security, please sign in again to continue.
          </CardDescription>
        </CardHeader>
        <CardBody className="flex gap-2">
          <Link to="/login" className="text-body-sm text-text-brand no-underline hover:underline">Sign in again</Link>
        </CardBody>
      </Card>
    </main>
  );
}