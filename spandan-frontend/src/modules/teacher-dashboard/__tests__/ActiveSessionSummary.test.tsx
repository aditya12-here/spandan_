import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ActiveSessionSummary } from '../components/ActiveSessionSummary';

const mockSessionsResult = vi.fn();

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: (...args: unknown[]) => mockSessionsResult(...args),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('ActiveSessionSummary', () => {
  beforeEach(() => {
    mockSessionsResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockSessionsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithRouter(<ActiveSessionSummary />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockSessionsResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Network error'),
      refetch: vi.fn(),
    });
    renderWithRouter(<ActiveSessionSummary />);
    expect(screen.getByText('Failed to load active sessions')).toBeInTheDocument();
  });

  it('shows empty state when no active session', () => {
    mockSessionsResult.mockReturnValue({
      data: { items: [], total: 0, page: 1, pageSize: 20 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithRouter(<ActiveSessionSummary />);
    expect(screen.getByText('No active session')).toBeInTheDocument();
  });

  it('renders active session card with CTA', () => {
    mockSessionsResult.mockReturnValue({
      data: {
        items: [
          { id: 's1', title: 'Chapter 5 Quiz', status: 'live', startsAt: '2026-07-14T12:00:00Z', endsAt: null, questionCount: 10, courseId: 'c1', teacherId: 't1' },
        ],
        total: 1,
        page: 1,
        pageSize: 20,
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithRouter(<ActiveSessionSummary />);
    expect(screen.getByText('Active Session')).toBeInTheDocument();
    expect(screen.getByText('Chapter 5 Quiz')).toBeInTheDocument();
    expect(screen.getByText('Go to Live Monitoring')).toBeInTheDocument();
    expect(screen.getByText('10 questions')).toBeInTheDocument();
  });
});
