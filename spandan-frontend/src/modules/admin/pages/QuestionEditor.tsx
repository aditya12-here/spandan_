import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function AdminQuestionEditor() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Question Editor</CardTitle>
        <CardDescription>Author questions manually.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Question editor will render here.</p>
      </CardBody>
    </Card>
  );
}

export default AdminQuestionEditor;