import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function AdminQuestionLibrary() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Question Library</CardTitle>
        <CardDescription>Browse and reuse questions.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Library table will render here.</p>
      </CardBody>
    </Card>
  );
}

export default AdminQuestionLibrary;