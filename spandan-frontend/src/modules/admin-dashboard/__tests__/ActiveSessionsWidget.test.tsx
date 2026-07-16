import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ActiveSessionsWidget } from '../components/ActiveSessionsWidget';

const mockSessionsResult = vi.fn();

vi.mock('@/modules/teacher/api/queries', () => ({
  useSessionsList: (...args: unknown[]) => mockSessionsResult(...args),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('ActiveSessionsWidget', () => {
  beforeEach(() => {
    mockSessionsResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockSessionsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithRouter(<ActiveSessionsWidget />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockSessionsResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Failed to load sessions'),
      refetch: vi.fn(),
    });
    renderWithRouter(<ActiveSessionsWidget />);
    expect(screen.getByText('Failed to load sessions')).toBeInTheDocument();
  });

  it('shows empty state when no active sessions', () => {
    mockSessionsResult.mockReturnValue({
      data: { items: [], total: 0, page: 1, pageSize: 20 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithRouter(<ActiveSessionsWidget />);
    expect(screen.getByText('No active sessions')).toBeInTheDocument();
  });

  it('renders only live sessions', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: [
          { id: 's1', title: 'Math Quiz', status: 'live', courseId: 'c1', teacherId: 't1', startsAt: '2026-07-14T12:00:00Z', endsAt: null, questionCount: 5 },
          { id: 's2', title: 'Science Quiz', status: 'scheduled', courseId: 'c1', teacherId: 't1', startsAt: '2026-07-15T12:00:00Z', endsAt: null, questionCount: 10 },
          { id: 's3', title: 'History Quiz', status: 'live', courseId: 'c2', teacherId: 't2', startsAt: '2026-07-14T14:00:00Z', endsAt: null, questionCount: 8 },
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
    renderWithRouter(<ActiveSessionsWidget />);

    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
    expect(screen.getByText('Math Quiz')).toBeInTheDocument();
    expect(screen.getByText('History Quiz')).toBeInTheDocument();
    expect(screen.queryByText('Science Quiz')).not.toBeInTheDocument();
    expect(screen.getByText('2 sessions currently live')).toBeInTheDocument();
  });
});
