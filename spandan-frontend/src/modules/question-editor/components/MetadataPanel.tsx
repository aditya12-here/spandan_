import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';

interface MetadataPanelProps {
  id: string | null;
  createdAt: string | null;
}

export function MetadataPanel({ id, createdAt }: MetadataPanelProps) {
  return (
    <Card padded={false}>
      <CardHeader className="px-5 pt-5 mb-2">
        <CardTitle>Metadata</CardTitle>
      </CardHeader>
      <CardBody className="px-5 pb-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body-sm">
          <dt className="text-text-secondary">ID</dt>
          <dd className="text-text-primary font-mono">
            {id ?? 'Not yet created'}
          </dd>
          <dt className="text-text-secondary">Created</dt>
          <dd className="text-text-primary">
            {createdAt ?? 'Not yet created'}
          </dd>
        </dl>
      </CardBody>
    </Card>
  );
}
