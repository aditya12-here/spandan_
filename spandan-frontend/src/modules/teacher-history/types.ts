import type { Iso8601Date } from '@/core/api/types';

export type HistoryEventType =
  | 'session_ended'
  | 'session_started'
  | 'intervention_published'
  | 'resource_added'
  | 'resource_updated'
  | 'note_created'
  | 'discussion_created'
  | 'repeat_scheduled'
  | 'analytics_snapshot'
  | 'notification_sent';

export interface TimelineItemBase {
  id: string;
  type: HistoryEventType;
  title: string;
  description: string;
  timestamp: Iso8601Date;
  sessionId: string;
  sessionTitle: string;
}

export interface SessionEndedEvent extends TimelineItemBase {
  type: 'session_ended';
  metrics?: {
    totalQuestions: number;
    averageAccuracy: number;
    participationRate: number;
  };
}

export interface SessionStartedEvent extends TimelineItemBase {
  type: 'session_started';
}

export interface InterventionPublishedEvent extends TimelineItemBase {
  type: 'intervention_published';
  sections: string[];
}

export interface ResourceAddedEvent extends TimelineItemBase {
  type: 'resource_added';
  resourceType: string;
}

export interface ResourceUpdatedEvent extends TimelineItemBase {
  type: 'resource_updated';
  resourceType: string;
}

export interface NoteCreatedEvent extends TimelineItemBase {
  type: 'note_created';
}

export interface DiscussionCreatedEvent extends TimelineItemBase {
  type: 'discussion_created';
}

export interface RepeatScheduledEvent extends TimelineItemBase {
  type: 'repeat_scheduled';
  repeatDate: Iso8601Date;
}

export interface AnalyticsSnapshotEvent extends TimelineItemBase {
  type: 'analytics_snapshot';
  accuracy: number;
  participation: number;
}

export interface NotificationSentEvent extends TimelineItemBase {
  type: 'notification_sent';
  notificationType: string;
}

export type TimelineItem =
  | SessionEndedEvent
  | SessionStartedEvent
  | InterventionPublishedEvent
  | ResourceAddedEvent
  | ResourceUpdatedEvent
  | NoteCreatedEvent
  | DiscussionCreatedEvent
  | RepeatScheduledEvent
  | AnalyticsSnapshotEvent
  | NotificationSentEvent;

export type TimelineTab = 'all' | 'sessions' | 'interventions' | 'resources' | 'analytics' | 'notifications';

export interface HistoryFilters {
  tab: TimelineTab;
  search: string;
  dateFrom: Iso8601Date | undefined;
  dateTo: Iso8601Date | undefined;
  sessionId: string | undefined;
}

export interface TeacherHistoryParams {
  page: number;
  pageSize: number;
  search?: string;
  dateFrom?: Iso8601Date;
  dateTo?: Iso8601Date;
  sessionId?: string;
}
