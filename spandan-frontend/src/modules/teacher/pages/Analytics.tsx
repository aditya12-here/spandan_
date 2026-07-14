import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function TeacherAnalytics() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
        <CardDescription>Class-wide engagement and performance.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Analytics dashboard will render here.</p>
      </CardBody>
    </Card>
  );
}

export default TeacherAnalytics;