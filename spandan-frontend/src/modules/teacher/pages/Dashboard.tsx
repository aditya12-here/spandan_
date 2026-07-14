import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function TeacherDashboard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard</CardTitle>
        <CardDescription>Today&rsquo;s sessions and quick actions.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Teacher dashboard will render here.</p>
      </CardBody>
    </Card>
  );
}

export default TeacherDashboard;