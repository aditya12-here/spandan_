import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function TeacherResourcesHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Resources history</CardTitle>
        <CardDescription>Previously used materials.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">History list will render here.</p>
      </CardBody>
    </Card>
  );
}

export default TeacherResourcesHistory;