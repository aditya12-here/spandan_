import { Tabs, TabList, Tab, TabPanel } from '@/core/navigation/tabs/Tabs';

import type { ReactNode } from 'react';

interface InterventionTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  notesContent: ReactNode;
  discussionsContent: ReactNode;
  resourcesContent: ReactNode;
  repeatContent: ReactNode;
}

const TABS = [
  { value: 'notes', label: 'Notes' },
  { value: 'discussions', label: 'Discussions' },
  { value: 'resources', label: 'Resources' },
  { value: 'repeat', label: 'Repeat Session' },
];

function InterventionTabs({
  activeTab,
  onTabChange,
  notesContent,
  discussionsContent,
  resourcesContent,
  repeatContent,
}: InterventionTabsProps) {
  return (
    <Tabs value={activeTab} onValueChange={onTabChange}>
      <TabList>
        {TABS.map((t) => (
          <Tab key={t.value} value={t.value}>{t.label}</Tab>
        ))}
      </TabList>
      <TabPanel value="notes">{notesContent}</TabPanel>
      <TabPanel value="discussions">{discussionsContent}</TabPanel>
      <TabPanel value="resources">{resourcesContent}</TabPanel>
      <TabPanel value="repeat">{repeatContent}</TabPanel>
    </Tabs>
  );
}

export { InterventionTabs };
