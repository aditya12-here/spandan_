import { Clock } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function Maintenance() {
  return (
    <main id="spandan-main-content" tabIndex={-1} className="min-h-screen flex items-center justify-center px-4 py-12 bg-canvas">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-2 text-feedback-warning">
            <Clock className="h-5 w-5" aria-hidden="true" />
            <CardTitle>Scheduled maintenance</CardTitle>
          </div>
          <CardDescription>
            Spandan is briefly offline for upgrades. We&rsquo;ll be back shortly.
          </CardDescription>
        </CardHeader>
        <CardBody>
          <p className="text-body-sm text-text-secondary m-0">
            If you need urgent help, please contact support.
          </p>
        </CardBody>
      </Card>
    </main>
  );
}