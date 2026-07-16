import { Card, CardBody } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { History, Play, Send, Library, FileText, MessageSquare, Repeat, BarChart3, Bell } from 'lucide-react';
import type { TimelineItem as TimelineItemType } from '../types';

interface TimelineItemProps {
  item: TimelineItemType;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  session_ended: History,
  session_started: Play,
  intervention_published: Send,
  resource_added: Library,
  resource_updated: Library,
  note_created: FileText,
  discussion_created: MessageSquare,
  repeat_scheduled: Repeat,
  analytics_snapshot: BarChart3,
  notification_sent: Bell,
};

const LABELS: Record<string, string> = {
  session_ended: 'Session Ended',
  session_started: 'Session Started',
  intervention_published: 'Intervention Published',
  resource_added: 'Resource Added',
  resource_updated: 'Resource Updated',
  note_created: 'Note Created',
  discussion_created: 'Discussion Created',
  repeat_scheduled: 'Repeat Scheduled',
  analytics_snapshot: 'Analytics Snapshot',
  notification_sent: 'Notification Sent',
};

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function TimelineItem({ item }: TimelineItemProps) {
  const Icon = ICONS[item.type] ?? History;

  return (
    <div className="relative pl-8 pb-6">
      <div className="absolute left-2 top-1 flex items-center justify-center w-4 h-4 rounded-full bg-primary-100 dark:bg-primary-900">
        <Icon className="w-3 h-3 text-primary-600 dark:text-primary-400" />
      </div>
      <Card>
        <CardBody>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="neutral">{LABELS[item.type] ?? item.type}</Badge>
                <span className="text-xs text-gray-500">
                  {formatTimestamp(item.timestamp)}
                </span>
              </div>
              <h3 className="text-sm font-medium truncate">{item.title}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>
              {item.type === 'session_ended' && item.metrics && (
                <div className="flex gap-4 mt-2 text-xs text-gray-500">
                  <span>{item.metrics.totalQuestions} questions</span>
                  <span>{item.metrics.averageAccuracy}% accuracy</span>
                  <span>{item.metrics.participationRate}% participation</span>
                </div>
              )}
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export { TimelineItem };
