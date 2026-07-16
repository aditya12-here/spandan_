import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Settings } from 'lucide-react';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';

export function ProfilePreferencesTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
      </CardHeader>
      <CardBody>
        <EmptyState
          icon={<Settings className="h-6 w-6" />}
          title="Preferences coming soon"
          description="You will be able to customize your experience here in a future update."
        />
      </CardBody>
    </Card>
  );
}
