import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActiveSessionsTable } from '../components/ActiveSessionsTable';

const mockSessionsResult = vi.fn();

vi.mock('../hooks/useActiveSessions', () => ({
  useActiveSessions: (...args: unknown[]) => mockSessionsResult(...args),
}));

const defaultProps = { onSelectSession: vi.fn(), selectedSessionId: null };

describe('ActiveSessionsTable', () => {
  beforeEach(() => {
    mockSessionsResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockSessionsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<ActiveSessionsTable {...defaultProps} />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockSessionsResult.mockReturnValue({
      data: undefined, isLoading: false, isError: true, error: new Error('Failed to load'), refetch: vi.fn(),
    });
    render(<ActiveSessionsTable {...defaultProps} />);
    expect(screen.getByText('Failed to load')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('shows empty state', () => {
    mockSessionsResult.mockReturnValue({
      data: [], isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<ActiveSessionsTable {...defaultProps} />);
    expect(screen.getByText('No active sessions')).toBeInTheDocument();
  });

  it('renders session rows', () => {
    mockSessionsResult.mockReturnValue({
      data: [
        { id: '1', title: 'Quiz A', teacherName: 'Alice', cohortName: 'C1', status: 'live', startedAt: new Date().toISOString(), duration: 15 },
        { id: '2', title: 'Quiz B', teacherName: 'Bob', cohortName: 'C2', status: 'live', startedAt: new Date().toISOString(), duration: 30 },
      ],
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<ActiveSessionsTable {...defaultProps} />);

    expect(screen.getByText('Quiz A')).toBeInTheDocument();
    expect(screen.getByText('Quiz B')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getAllByText('Live').length).toBe(3);
  });

  it('calls onSelectSession when row is clicked', () => {
    const onSelectSession = vi.fn();
    mockSessionsResult.mockReturnValue({
      data: [
        { id: '1', title: 'Quiz A', teacherName: 'Alice', cohortName: 'C1', status: 'live', startedAt: new Date().toISOString(), duration: 15 },
      ],
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<ActiveSessionsTable {...defaultProps} onSelectSession={onSelectSession} />);

    fireEvent.click(screen.getByText('Quiz A'));
    expect(onSelectSession).toHaveBeenCalledWith('1');
  });

  it('filters sessions by search query', () => {
    mockSessionsResult.mockReturnValue({
      data: [
        { id: '1', title: 'Algebra', teacherName: 'Alice', cohortName: 'C1', status: 'live', startedAt: new Date().toISOString(), duration: 15 },
        { id: '2', title: 'Biology', teacherName: 'Bob', cohortName: 'C2', status: 'live', startedAt: new Date().toISOString(), duration: 30 },
      ],
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<ActiveSessionsTable {...defaultProps} />);

    const searchInput = screen.getByLabelText('Search active sessions');
    fireEvent.change(searchInput, { target: { value: 'Algebra' } });

    expect(screen.getByText('Algebra')).toBeInTheDocument();
    expect(screen.queryByText('Biology')).not.toBeInTheDocument();
  });
});
