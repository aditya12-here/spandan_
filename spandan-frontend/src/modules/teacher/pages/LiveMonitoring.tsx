import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function TeacherLiveMonitoring() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live Monitoring</CardTitle>
        <CardDescription>Real-time student activity.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Live monitoring dashboard will render here.</p>
      </CardBody>
    </Card>
  );
}

export default TeacherLiveMonitoring;