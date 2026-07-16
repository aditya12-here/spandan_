import { Card, CardBody, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { useProfile } from '@/modules/authentication';
import { relativeTime, formatDate } from '../utils/relativeTime';

export function ProfileAccountTab() {
  const { data: profile } = useProfile();
  if (!profile) return null;
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardBody>
          <dl className="m-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="text-caption text-text-secondary font-medium mb-1">Last Login</dt>
              <dd className="text-body text-text-primary m-0">
                {profile.lastLoginAt ? (
                  <time dateTime={profile.lastLoginAt} title={formatDate(profile.lastLoginAt)}>
                    {relativeTime(profile.lastLoginAt)}
                  </time>
                ) : (
                  'Not available'
                )}
              </dd>
            </div>
          </dl>
        </CardBody>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <CardBody>
          <p className="text-body-sm text-text-secondary m-0">
            Password management is not available yet. You will be able to change your password here in a future update.
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
