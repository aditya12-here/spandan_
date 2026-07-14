import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { useTypedParams } from '@/core/routing/utils/useTypedParams';

export function AdminReviewDetail() {
  const { reviewId } = useTypedParams<'reviewId'>();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Review</CardTitle>
        <CardDescription>Approve, reject, or edit.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">
          Review for <code>{reviewId}</code> will render here.
        </p>
      </CardBody>
    </Card>
  );
}

export default AdminReviewDetail;