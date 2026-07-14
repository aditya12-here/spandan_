import { WifiOff } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';

export function NetworkError() {
  return (
    <main id="spandan-main-content" tabIndex={-1} className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-2 text-feedback-error">
            <WifiOff className="h-5 w-5" aria-hidden="true" />
            <CardTitle>Can&rsquo;t reach the server</CardTitle>
          </div>
          <CardDescription>
            Check your internet connection, then retry.
          </CardDescription>
        </CardHeader>
        <CardBody className="flex gap-2">
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </CardBody>
      </Card>
    </main>
  );
}