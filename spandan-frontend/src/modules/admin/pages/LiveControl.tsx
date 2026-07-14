import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function AdminLiveControl() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live Quiz Control</CardTitle>
        <CardDescription>Manage in-flight quizzes.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Live controls will render here.</p>
      </CardBody>
    </Card>
  );
}

export default AdminLiveControl;