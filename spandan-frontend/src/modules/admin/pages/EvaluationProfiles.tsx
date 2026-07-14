import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function AdminEvaluationProfiles() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Evaluation Profiles</CardTitle>
        <CardDescription>Define rubrics and weightings.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Profile editor will render here.</p>
      </CardBody>
    </Card>
  );
}

export default AdminEvaluationProfiles;