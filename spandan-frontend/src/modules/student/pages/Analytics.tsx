import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function StudentAnalytics() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>My Analytics</CardTitle>
        <CardDescription>Your performance over time.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Personal performance charts will render here.</p>
      </CardBody>
    </Card>
  );
}

export default StudentAnalytics;