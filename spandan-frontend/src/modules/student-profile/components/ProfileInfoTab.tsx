import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { useProfile } from '@/modules/authentication';

export function ProfileInfoTab() {
  const { data: profile } = useProfile();
  if (!profile) return null;
  const fields = [
    { label: 'Full Name', value: profile.fullName },
    { label: 'Email', value: profile.email },
    { label: 'Role', value: <Badge variant="brand">{profile.role}</Badge> },
  ];
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Information</CardTitle>
      </CardHeader>
      <CardBody>
        <dl className="m-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.label}>
              <dt className="text-caption text-text-secondary font-medium mb-1">{f.label}</dt>
              <dd className="text-body text-text-primary m-0">{f.value}</dd>
            </div>
          ))}
        </dl>
      </CardBody>
    </Card>
  );
}
