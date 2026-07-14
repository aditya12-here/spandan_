import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function StudentLiveSession() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live Session</CardTitle>
        <CardDescription>Answer questions in real time.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Live session content will render here.</p>
      </CardBody>
    </Card>
  );
}

export default StudentLiveSession;