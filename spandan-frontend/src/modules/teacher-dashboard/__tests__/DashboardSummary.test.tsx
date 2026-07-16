import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardSummary } from '../components/DashboardSummary';

const mockSessionsResult = vi.fn();

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: (...args: unknown[]) => mockSessionsResult(...args),
}));

describe('DashboardSummary', () => {
  beforeEach(() => {
    mockSessionsResult.mockReset();
  });

  it('shows loading skeletons when data is loading', () => {
    mockSessionsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<DashboardSummary />);
    const busyContainers = container.querySelectorAll('[aria-busy="true"]');
    expect(busyContainers.length).toBeGreaterThanOrEqual(3);
  });

  it('shows error state when sessions fail', () => {
    mockSessionsResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('API error'),
      refetch: vi.fn(),
    });
    render(<DashboardSummary />);
    expect(screen.getByText('Failed to load sessions')).toBeInTheDocument();
  });

  it('renders three stat cards with session counts', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: [
          { id: 's1', title: 'Live Quiz', status: 'live', startsAt: '2026-07-14T12:00:00Z', endsAt: null, questionCount: 5, courseId: 'c1', teacherId: 't1' },
          { id: 's2', title: 'Scheduled Quiz', status: 'scheduled', startsAt: '2026-07-15T10:00:00Z', endsAt: null, questionCount: 10, courseId: 'c1', teacherId: 't1' },
          { id: 's3', title: 'Ended Today', status: 'ended', startsAt: '2026-07-14T08:00:00Z', endsAt: '2026-07-14T09:00:00Z', questionCount: 8, courseId: 'c1', teacherId: 't1' },
        ],
        total: 3,
        page: 1,
        pageSize: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    render(<DashboardSummary />);
    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('Upcoming Sessions')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText("Today's Sessions")).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('renders zeros when sessions list is empty', () => {
    mockSessionsResult.mockReturnValue({
      data: { items: [], total: 0, page: 1, pageSize: 20 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    render(<DashboardSummary />);
    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBe(3);
  });
});
