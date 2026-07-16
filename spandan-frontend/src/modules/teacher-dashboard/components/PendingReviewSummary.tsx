import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { ClipboardList } from 'lucide-react';

export function PendingReviewSummary() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Review</CardTitle>
        <CardDescription>Questions awaiting approval</CardDescription>
      </CardHeader>
      <CardBody>
        <EmptyState
          title="Coming soon"
          description="Pending review summary will appear here when available"
          icon={<ClipboardList size={28} className="text-text-tertiary" />}
          fillHeight={false}
        />
      </CardBody>
    </Card>
  );
}
