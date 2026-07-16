import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { RecentActivity } from '../components/RecentActivity';

const mockNotificationsResult = vi.fn();

vi.mock('@/modules/notifications/api', () => ({
  useNotifications: (...args: unknown[]) => mockNotificationsResult(...args),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('RecentActivity', () => {
  beforeEach(() => {
    mockNotificationsResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockNotificationsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithRouter(<RecentActivity />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockNotificationsResult.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('Failed to fetch'), refetch: vi.fn() });
    renderWithRouter(<RecentActivity />);
    expect(screen.getByText('Activity unavailable')).toBeInTheDocument();
  });

  it('shows empty state when no notifications', () => {
    mockNotificationsResult.mockReturnValue({ data: { items: [], hasMore: false }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithRouter(<RecentActivity />);
    expect(screen.getByText('No recent activity')).toBeInTheDocument();
  });

  it('renders activity items when data is available', () => {
    const items = [
      { id: 'a1', kind: 'info', title: 'New session started', body: 'Chapter 5 quiz', link: null, read: true, createdAt: '2026-07-14T11:00:00Z' },
      { id: 'a2', kind: 'success', title: 'Results published', body: 'You scored 90%', link: null, read: false, createdAt: '2026-07-14T10:30:00Z' },
    ];
    mockNotificationsResult.mockReturnValue({ data: { items, hasMore: false }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithRouter(<RecentActivity />);
    expect(screen.getByText('New session started')).toBeInTheDocument();
    expect(screen.getByText('Results published')).toBeInTheDocument();
    expect(screen.getByText('View notifications')).toBeInTheDocument();
  });

  it('shows "View all activity" when hasMore is true', () => {
    const items = [
      { id: 'a1', kind: 'info', title: 'Session started', body: '', link: null, read: true, createdAt: '2026-07-14T11:00:00Z' },
    ];
    mockNotificationsResult.mockReturnValue({ data: { items, hasMore: true }, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithRouter(<RecentActivity />);
    expect(screen.getByText('View all activity')).toBeInTheDocument();
  });
});
