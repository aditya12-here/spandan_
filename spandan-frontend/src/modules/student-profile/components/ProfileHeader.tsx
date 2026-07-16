import { Avatar } from '@/core/design-system/components/Avatar';
import { Badge } from '@/core/design-system/components/Badge';
import { Card } from '@/core/design-system/components/Card';
import { useProfile } from '@/modules/authentication';

export function ProfileHeader() {
  const { data: profile } = useProfile();
  if (!profile) return null;
  return (
    <Card className="flex flex-col items-center text-center py-8">
      <Avatar name={profile.fullName} size="xl" />
      <h2 className="text-h3 font-semibold text-text-primary mt-4 mb-1">{profile.fullName}</h2>
      <p className="text-body-sm text-text-secondary mb-3">{profile.email}</p>
      <Badge variant="brand">{profile.role}</Badge>
    </Card>
  );
}
