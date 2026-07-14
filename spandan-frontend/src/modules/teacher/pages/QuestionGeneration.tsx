import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function TeacherQuestionGeneration() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Question Generation</CardTitle>
        <CardDescription>AI-assisted quiz authoring.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Question generation UI will render here.</p>
      </CardBody>
    </Card>
  );
}

export default TeacherQuestionGeneration;