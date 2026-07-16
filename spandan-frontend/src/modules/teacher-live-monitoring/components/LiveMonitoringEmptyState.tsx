import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { Activity } from 'lucide-react';

export function LiveMonitoringEmptyState() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <EmptyState
        title="No Session Selected"
        description="Select a live session from the Sessions page or navigate to a session detail and click 'View Live Monitoring'."
        icon={<Activity size={48} className="text-text-tertiary" />}
        fillHeight={false}
      />
    </div>
  );
}
