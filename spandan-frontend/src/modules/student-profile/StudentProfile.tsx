import { useState } from 'react';
import { Tabs, TabList, Tab, TabPanel } from '@/core/navigation/tabs/Tabs';
import { useProfile } from '@/modules/authentication';
import { ProfileHeader } from './components/ProfileHeader';
import { ProfileInfoTab } from './components/ProfileInfoTab';
import { ProfileAccountTab } from './components/ProfileAccountTab';
import { ProfilePreferencesTab } from './components/ProfilePreferencesTab';
import { ProfileSkeleton } from './components/ProfileSkeleton';
import { ProfileErrorState } from './components/ProfileErrorState';

const TABS = ['info', 'account', 'preferences'] as const;
type TabId = (typeof TABS)[number];

const TAB_LABELS: Record<TabId, string> = {
  info: 'Personal Info',
  account: 'Account',
  preferences: 'Preferences',
};

export function StudentProfile() {
  const { data: profile, isLoading, isError, refetch } = useProfile();
  const [tab, setTab] = useState<TabId>('info');

  if (isLoading) return <ProfileSkeleton />;
  if (isError) return <ProfileErrorState onRetry={() => refetch()} />;
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
        <p className="text-body">No profile data available.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <ProfileHeader />
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} variant="underline">
        <TabList>
          {TABS.map((id) => (
            <Tab key={id} value={id}>
              {TAB_LABELS[id]}
            </Tab>
          ))}
        </TabList>
        <TabPanel value="info">
          <ProfileInfoTab />
        </TabPanel>
        <TabPanel value="account">
          <ProfileAccountTab />
        </TabPanel>
        <TabPanel value="preferences">
          <ProfilePreferencesTab />
        </TabPanel>
      </Tabs>
    </div>
  );
}

export default StudentProfile;
