import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function StudentLearningSupport() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Learning Support</CardTitle>
        <CardDescription>Helpful resources and interventions.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Learning support content will render here.</p>
      </CardBody>
    </Card>
  );
}

export default StudentLearningSupport;