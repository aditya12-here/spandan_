import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { useTypedParams } from '@/core/routing/utils/useTypedParams';

export function TeacherSessionDetail() {
  const { sessionId } = useTypedParams<'sessionId'>();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Session detail</CardTitle>
        <CardDescription>Live analytics and controls.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">
          Session detail for <code>{sessionId}</code> will render here.
        </p>
      </CardBody>
    </Card>
  );
}

export default TeacherSessionDetail;