import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const mockTimelineResult = vi.fn();
const mockFilters = {
  filters: { tab: 'all' as const, search: '', dateFrom: undefined, dateTo: undefined, sessionId: undefined },
  setTab: vi.fn(),
  setSearch: vi.fn(),
  setDateRange: vi.fn(),
  setSessionId: vi.fn(),
  resetFilters: vi.fn(),
};

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: () => ({
    data: { items: [], total: 0, page: 1, pageSize: 20 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock('../hooks/useHistoryFilters', () => ({
  useHistoryFilters: () => mockFilters,
}));

vi.mock('../hooks/useTimeline', () => ({
  useTimeline: (...args: unknown[]) => mockTimelineResult(...args),
}));

async function loadComponent() {
  const mod = await import('../TeacherHistory');
  return mod.TeacherHistory;
}

describe('TeacherHistory', () => {
  beforeEach(() => {
    mockTimelineResult.mockReset();
    mockFilters.setTab = vi.fn();
    mockFilters.setSearch = vi.fn();
  });

  it('renders the page title', async () => {
    mockTimelineResult.mockReturnValue({
      items: [],
      isLoading: false,
      isError: false,
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      refetch: vi.fn(),
    });

    const TeacherHistory = await loadComponent();
    render(<TeacherHistory />);

    expect(screen.getByText('History')).toBeInTheDocument();
    expect(
      screen.getByText('A timeline of your teaching activity across all sessions.'),
    ).toBeInTheDocument();
  });

  it('renders the filter bar', async () => {
    mockTimelineResult.mockReturnValue({
      items: [],
      isLoading: false,
      isError: false,
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      refetch: vi.fn(),
    });

    const TeacherHistory = await loadComponent();
    render(<TeacherHistory />);

    expect(screen.getByPlaceholderText('Search history...')).toBeInTheDocument();
  });

  it('renders tab labels', async () => {
    mockTimelineResult.mockReturnValue({
      items: [],
      isLoading: false,
      isError: false,
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      refetch: vi.fn(),
    });

    const TeacherHistory = await loadComponent();
    render(<TeacherHistory />);

    expect(screen.getByText('All')).toBeInTheDocument();
    expect(screen.getByText('Sessions')).toBeInTheDocument();
    expect(screen.getByText('Interventions')).toBeInTheDocument();
    expect(screen.getByText('Resources')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  it('shows timeline items when data is loaded', async () => {
    mockTimelineResult.mockReturnValue({
      items: [
        {
          id: 'evt-1',
          type: 'session_ended',
          title: 'Math Quiz',
          description: 'Session ended with 10 questions',
          timestamp: '2026-07-14T10:00:00Z',
          sessionId: 's1',
          sessionTitle: 'Math Quiz',
          metrics: { totalQuestions: 10, averageAccuracy: 85, participationRate: 92 },
        },
      ],
      isLoading: false,
      isError: false,
      totalItems: 1,
      totalPages: 1,
      currentPage: 1,
      refetch: vi.fn(),
    });

    const TeacherHistory = await loadComponent();
    render(<TeacherHistory />);

    expect(screen.getByText('Math Quiz')).toBeInTheDocument();
    expect(screen.getByText('Session Ended')).toBeInTheDocument();
  });

  it('shows skeleton when loading', async () => {
    mockTimelineResult.mockReturnValue({
      items: [],
      isLoading: true,
      isError: false,
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      refetch: vi.fn(),
    });

    const TeacherHistory = await loadComponent();
    const { container } = render(<TeacherHistory />);

    expect(container.querySelectorAll('[aria-busy="true"]').length).toBeGreaterThanOrEqual(1);
  });

  it('shows error state', async () => {
    mockTimelineResult.mockReturnValue({
      items: [],
      isLoading: false,
      isError: true,
      totalItems: 0,
      totalPages: 0,
      currentPage: 1,
      refetch: vi.fn(),
    });

    const TeacherHistory = await loadComponent();
    render(<TeacherHistory />);

    expect(screen.getByText('Failed to load history. Please try again.')).toBeInTheDocument();
  });
});
