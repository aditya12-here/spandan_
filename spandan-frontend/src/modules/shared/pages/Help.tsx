import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';

export function Help() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Help & Docs</CardTitle>
        <CardDescription>Documentation, FAQ, contact.</CardDescription>
      </CardHeader>
      <CardBody>
        <p className="text-body text-text-secondary m-0">Help center will render here.</p>
      </CardBody>
    </Card>
  );
}

export default Help;