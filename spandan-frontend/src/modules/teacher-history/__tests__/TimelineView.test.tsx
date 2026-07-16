import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimelineView } from '../components/TimelineView';
import type { TimelineItem as TimelineItemType } from '../types';

const mockItem: TimelineItemType = {
  id: 'evt-1',
  type: 'session_ended',
  title: 'Math Quiz',
  description: 'Session ended',
  timestamp: '2026-07-14T10:00:00Z',
  sessionId: 's1',
  sessionTitle: 'Math Quiz',
  metrics: { totalQuestions: 10, averageAccuracy: 85, participationRate: 92 },
};

describe('TimelineView', () => {
  it('renders skeleton when loading', () => {
    const { container } = render(
      <TimelineView items={[]} isLoading={true} isError={false} hasMore={false} onLoadMore={vi.fn()} />,
    );
    const skeletons = container.querySelectorAll('[aria-busy="true"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(1);
  });

  it('renders error state', () => {
    render(
      <TimelineView items={[]} isLoading={false} isError={true} hasMore={false} onLoadMore={vi.fn()} />,
    );
    expect(screen.getByText('Failed to load history. Please try again.')).toBeInTheDocument();
  });

  it('renders empty state when no items', () => {
    render(
      <TimelineView items={[]} isLoading={false} isError={false} hasMore={false} onLoadMore={vi.fn()} />,
    );
    expect(screen.getByText('No History Yet')).toBeInTheDocument();
  });

  it('renders timeline items', () => {
    render(
      <TimelineView
        items={[mockItem]}
        isLoading={false}
        isError={false}
        hasMore={false}
        onLoadMore={vi.fn()}
      />,
    );
    expect(screen.getByText('Math Quiz')).toBeInTheDocument();
    expect(screen.getByText('Session Ended')).toBeInTheDocument();
  });

  it('shows Load More button when hasMore is true', () => {
    render(
      <TimelineView
        items={[mockItem]}
        isLoading={false}
        isError={false}
        hasMore={true}
        onLoadMore={vi.fn()}
      />,
    );
    expect(screen.getByText('Load More')).toBeInTheDocument();
  });

  it('hides Load More button when hasMore is false', () => {
    render(
      <TimelineView
        items={[mockItem]}
        isLoading={false}
        isError={false}
        hasMore={false}
        onLoadMore={vi.fn()}
      />,
    );
    expect(screen.queryByText('Load More')).not.toBeInTheDocument();
  });

  it('renders multiple items', () => {
    const items: TimelineItemType[] = [
      mockItem,
      { ...mockItem, id: 'evt-2', title: 'Science Quiz', type: 'session_started' },
    ];

    render(
      <TimelineView
        items={items}
        isLoading={false}
        isError={false}
        hasMore={false}
        onLoadMore={vi.fn()}
      />,
    );

    expect(screen.getByText('Math Quiz')).toBeInTheDocument();
    expect(screen.getByText('Science Quiz')).toBeInTheDocument();
  });
});
