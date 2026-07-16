import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimelineItem } from '../components/TimelineItem';
import type { TimelineItem as TimelineItemType } from '../types';

const baseItem: TimelineItemType = {
  id: 'evt-1',
  type: 'session_ended',
  title: 'Math Quiz',
  description: 'Session ended with 10 questions',
  timestamp: '2026-07-14T10:00:00Z',
  sessionId: 's1',
  sessionTitle: 'Math Quiz',
  metrics: {
    totalQuestions: 10,
    averageAccuracy: 85,
    participationRate: 92,
  },
};

describe('TimelineItem', () => {
  it('renders the badge with type label', () => {
    render(<TimelineItem item={baseItem} />);
    expect(screen.getByText('Session Ended')).toBeInTheDocument();
  });

  it('renders the title', () => {
    render(<TimelineItem item={baseItem} />);
    expect(screen.getByText('Math Quiz')).toBeInTheDocument();
  });

  it('renders the description', () => {
    render(<TimelineItem item={baseItem} />);
    expect(screen.getByText('Session ended with 10 questions')).toBeInTheDocument();
  });

  it('renders metrics for session_ended type', () => {
    render(<TimelineItem item={baseItem} />);
    expect(screen.getByText('10 questions')).toBeInTheDocument();
    expect(screen.getByText('85% accuracy')).toBeInTheDocument();
    expect(screen.getByText('92% participation')).toBeInTheDocument();
  });

  it('renders with session_started type', () => {
    const startedItem: TimelineItemType = {
      id: 'evt-2',
      type: 'session_started',
      title: 'History Quiz',
      description: 'Session started',
      timestamp: '2026-07-14T09:00:00Z',
      sessionId: 's2',
      sessionTitle: 'History Quiz',
    };

    render(<TimelineItem item={startedItem} />);
    expect(screen.getByText('Session Started')).toBeInTheDocument();
    expect(screen.getByText('History Quiz')).toBeInTheDocument();
  });

  it('renders intervention_published type', () => {
    const item: TimelineItemType = {
      id: 'evt-3',
      type: 'intervention_published',
      title: 'Extra Practice',
      description: 'Intervention published for struggling students',
      timestamp: '2026-07-14T08:00:00Z',
      sessionId: 's1',
      sessionTitle: 'Math Quiz',
      sections: ['practice', 'review'],
    };

    render(<TimelineItem item={item} />);
    expect(screen.getByText('Intervention Published')).toBeInTheDocument();
  });

  it('renders resource_added type', () => {
    const item: TimelineItemType = {
      id: 'evt-4',
      type: 'resource_added',
      title: 'Worksheet PDF',
      description: 'New resource added',
      timestamp: '2026-07-14T07:00:00Z',
      sessionId: 's1',
      sessionTitle: 'Math Quiz',
      resourceType: 'pdf',
    };

    render(<TimelineItem item={item} />);
    expect(screen.getByText('Resource Added')).toBeInTheDocument();
  });

  it('renders analytics_snapshot type', () => {
    const item: TimelineItemType = {
      id: 'evt-5',
      type: 'analytics_snapshot',
      title: 'Class Performance',
      description: 'Weekly analytics snapshot',
      timestamp: '2026-07-14T06:00:00Z',
      sessionId: 's1',
      sessionTitle: 'Math Quiz',
      accuracy: 78,
      participation: 88,
    };

    render(<TimelineItem item={item} />);
    expect(screen.getByText('Analytics Snapshot')).toBeInTheDocument();
  });

  it('renders notification_sent type', () => {
    const item: TimelineItemType = {
      id: 'evt-6',
      type: 'notification_sent',
      title: 'Quiz Reminder',
      description: 'Students notified about upcoming quiz',
      timestamp: '2026-07-14T05:00:00Z',
      sessionId: 's1',
      sessionTitle: 'Math Quiz',
      notificationType: 'reminder',
    };

    render(<TimelineItem item={item} />);
    expect(screen.getByText('Notification Sent')).toBeInTheDocument();
  });
});
