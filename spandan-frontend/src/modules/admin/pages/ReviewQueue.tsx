import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function AdminReviewQueue() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Queue</CardTitle>
        <CardDescription>Pending AI-generated questions.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Review queue table will render here.</p>
      </CardBody>
    </Card>
  );
}

export default AdminReviewQueue;