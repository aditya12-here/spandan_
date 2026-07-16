import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NotificationList } from '../components/List';
import type { TeacherNotificationDTO } from '../types';

const mockNotifications: TeacherNotificationDTO[] = [
  { id: '1', kind: 'info', title: 'Test 1', body: 'Body 1', read: false, createdAt: '2026-07-14T10:00:00Z', category: 'live-session', priority: 'high', actions: [] },
  { id: '2', kind: 'warning', title: 'Test 2', body: 'Body 2', read: true, createdAt: '2026-07-14T09:00:00Z', category: 'student-response', priority: 'medium', actions: [] },
];

describe('NotificationList', () => {
  it('renders loading skeletons when isLoading is true', () => {
    render(<NotificationList notifications={[]} isLoading={true} isFetchingNextPage={false} hasNextPage={false} fetchNextPage={vi.fn()} onDelete={vi.fn()} onItemClick={vi.fn()} />);
    const skeletons = screen.getAllByRole('status');
    expect(skeletons.length).toBeGreaterThanOrEqual(6);
  });

  it('renders empty state when no notifications', () => {
    render(<NotificationList notifications={[]} isLoading={false} isFetchingNextPage={false} hasNextPage={false} fetchNextPage={vi.fn()} onDelete={vi.fn()} onItemClick={vi.fn()} />);
    expect(screen.getByText('No notifications yet.')).toBeInTheDocument();
  });

  it('renders empty state with search term', () => {
    render(<NotificationList notifications={[]} isLoading={false} isFetchingNextPage={false} hasNextPage={false} fetchNextPage={vi.fn()} onDelete={vi.fn()} onItemClick={vi.fn()} searchTerm="test" />);
    expect(screen.getByText('No notifications match your search.')).toBeInTheDocument();
  });

  it('renders notification items', () => {
    render(<NotificationList notifications={mockNotifications} isLoading={false} isFetchingNextPage={false} hasNextPage={false} fetchNextPage={vi.fn()} onDelete={vi.fn()} onItemClick={vi.fn()} />);
    expect(screen.getByText('Test 1')).toBeInTheDocument();
    expect(screen.getByText('Test 2')).toBeInTheDocument();
  });

  it('shows load more button when hasNextPage is true', () => {
    render(<NotificationList notifications={mockNotifications} isLoading={false} isFetchingNextPage={false} hasNextPage={true} fetchNextPage={vi.fn()} onDelete={vi.fn()} onItemClick={vi.fn()} />);
    expect(screen.getByText('Load more')).toBeInTheDocument();
  });

  it('shows spinner when fetching next page', () => {
    render(<NotificationList notifications={mockNotifications} isLoading={false} isFetchingNextPage={true} hasNextPage={true} fetchNextPage={vi.fn()} onDelete={vi.fn()} onItemClick={vi.fn()} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('calls fetchNextPage when load more is clicked', () => {
    const fetchNextPage = vi.fn();
    render(<NotificationList notifications={mockNotifications} isLoading={false} isFetchingNextPage={false} hasNextPage={true} fetchNextPage={fetchNextPage} onDelete={vi.fn()} onItemClick={vi.fn()} />);
    fireEvent.click(screen.getByText('Load more'));
    expect(fetchNextPage).toHaveBeenCalled();
  });
});