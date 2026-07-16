import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TeacherNotifications } from '../TeacherNotifications';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

const mockNotifications = [
  {
    id: '1',
    kind: 'info' as const,
    title: 'Test Notification 1',
    body: 'Body 1',
    read: false,
    createdAt: '2026-07-14T10:00:00Z',
    category: 'live-session' as const,
    priority: 'high' as const,
  },
  {
    id: '2',
    kind: 'info' as const,
    title: 'Test Notification 2',
    body: 'Body 2',
    read: true,
    createdAt: '2026-07-13T10:00:00Z',
    category: 'system' as const,
    priority: 'low' as const,
  },
];

vi.mock('../hooks/useNotificationsInfinite', () => ({
  useNotificationsInfinite: vi.fn(() => ({
    data: { pages: [{ items: mockNotifications, nextCursor: undefined, hasMore: false }] },
    isLoading: false,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: vi.fn(),
  })),
}));

vi.mock('../hooks/useNotificationDelete', () => ({
  useNotificationDelete: vi.fn(() => ({
    mutate: vi.fn(),
    isPending: false,
  })),
}));

vi.mock('@/modules/notifications/api/queries', () => ({
  useUnreadCount: vi.fn(() => ({ data: { count: 1 } })),
}));

vi.mock('@/modules/notifications/api/mutations', () => ({
  useMarkReadMutation: vi.fn(() => ({ mutate: vi.fn() })),
  useMarkAllReadMutation: vi.fn(() => ({ mutate: vi.fn(), isPending: false })),
}));

describe('TeacherNotifications', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders page header with title', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  it('renders unread badge when count > 0', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByText('1 unread')).toBeInTheDocument();
  });

  it('renders search bar', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByPlaceholderText('Search notifications…')).toBeInTheDocument();
  });

  it('renders filter chips', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Live Session')).toBeInTheDocument();
  });

  it('renders sort select', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByDisplayValue('newest')).toBeInTheDocument();
  });

  it('renders action buttons', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByText('Mark all read')).toBeInTheDocument();
    expect(screen.getByLabelText('Delete all')).toBeInTheDocument();
  });

  it('renders notification list', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByText('Test Notification 1')).toBeInTheDocument();
    expect(screen.getByText('Test Notification 2')).toBeInTheDocument();
  });

  it('shows category badge on notifications', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByText('Live Session')).toBeInTheDocument();
    expect(screen.getByText('System')).toBeInTheDocument();
  });

  it('shows unread indicator for unread notifications', () => {
    render(<TeacherNotifications />, { wrapper: createWrapper() });
    expect(screen.getByLabelText('Unread')).toBeInTheDocument();
  });
});