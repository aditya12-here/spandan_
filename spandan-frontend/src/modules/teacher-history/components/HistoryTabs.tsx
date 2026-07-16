import { Tabs, TabList, Tab, TabPanel } from '@/core/navigation/tabs/Tabs';
import type { TimelineTab } from '../types';

interface HistoryTabsProps {
  activeTab: TimelineTab;
  onTabChange: (tab: TimelineTab) => void;
  children: React.ReactNode;
}

const TABS: { value: TimelineTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'sessions', label: 'Sessions' },
  { value: 'interventions', label: 'Interventions' },
  { value: 'resources', label: 'Resources' },
  { value: 'analytics', label: 'Analytics' },
  { value: 'notifications', label: 'Notifications' },
];

function HistoryTabs({ activeTab, onTabChange, children }: HistoryTabsProps) {
  return (
    <Tabs value={activeTab} onValueChange={(v) => onTabChange(v as TimelineTab)}>
      <TabList>
        {TABS.map((t) => (
          <Tab key={t.value} value={t.value}>
            {t.label}
          </Tab>
        ))}
      </TabList>
      <TabPanel value={activeTab}>{children}</TabPanel>
    </Tabs>
  );
}

export { HistoryTabs };
