import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function AdminPublish() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Publish Quiz</CardTitle>
        <CardDescription>Send quizzes to classrooms.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Publish workflow will render here.</p>
      </CardBody>
    </Card>
  );
}

export default AdminPublish;