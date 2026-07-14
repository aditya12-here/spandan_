import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function StudentHome() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Home</CardTitle>
        <CardDescription>Your learning at a glance.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary">Welcome back. Live sessions and recent feedback will appear here.</p>
      </CardBody>
    </Card>
  );
}

export default StudentHome;