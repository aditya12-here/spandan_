import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { NotificationSummary } from '../components/NotificationSummary';

const mockUnreadResult = vi.fn();
const mockNotificationsResult = vi.fn();

vi.mock('@/modules/notifications/api', () => ({
  useUnreadCount: (...args: unknown[]) => mockUnreadResult(...args),
  useNotifications: (...args: unknown[]) => mockNotificationsResult(...args),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('NotificationSummary', () => {
  beforeEach(() => {
    mockUnreadResult.mockReset();
    mockNotificationsResult.mockReset();
  });

  it('shows loading state', () => {
    mockUnreadResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    mockNotificationsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithRouter(<NotificationSummary />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockUnreadResult.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('Network error'), refetch: vi.fn() });
    mockNotificationsResult.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithRouter(<NotificationSummary />);
    expect(screen.getByText('Notifications unavailable')).toBeInTheDocument();
  });

  it('shows empty state when no notifications', () => {
    mockUnreadResult.mockReturnValue({ data: { count: 0 }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockNotificationsResult.mockReturnValue({ data: { items: [], hasMore: false }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithRouter(<NotificationSummary />);
    expect(screen.getByText('No notifications')).toBeInTheDocument();
  });

  it('renders notifications when data is available', () => {
    const items = [
      { id: 'n1', kind: 'info', title: 'Session starting soon', body: '', link: null, read: false, createdAt: '2026-07-14T11:30:00Z' },
      { id: 'n2', kind: 'success', title: 'Results published', body: 'Class average 85%', link: null, read: true, createdAt: '2026-07-14T10:00:00Z' },
    ];
    mockUnreadResult.mockReturnValue({ data: { count: 1 }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockNotificationsResult.mockReturnValue({ data: { items, hasMore: true }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithRouter(<NotificationSummary />);
    expect(screen.getByText('1 unread')).toBeInTheDocument();
    expect(screen.getByText('Session starting soon')).toBeInTheDocument();
    expect(screen.getByText('Results published')).toBeInTheDocument();
    expect(screen.getByText('View all notifications')).toBeInTheDocument();
  });
});
