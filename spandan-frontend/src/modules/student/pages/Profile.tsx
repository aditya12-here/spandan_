import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function StudentProfile() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your account information.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Profile editor will render here.</p>
      </CardBody>
    </Card>
  );
}

export default StudentProfile;