import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SessionMonitoringPanel } from '../components/SessionMonitoringPanel';

const mockMonitoringResult = vi.fn();

vi.mock('../hooks/useSessionMonitoring', () => ({
  useSessionMonitoring: (...args: unknown[]) => mockMonitoringResult(...args),
}));

describe('SessionMonitoringPanel', () => {
  beforeEach(() => {
    mockMonitoringResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockMonitoringResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<SessionMonitoringPanel sessionId="s1" />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockMonitoringResult.mockReturnValue({
      data: undefined, isLoading: false, isError: true, error: new Error('Failed to load'), refetch: vi.fn(),
    });
    render(<SessionMonitoringPanel sessionId="s1" />);
    expect(screen.getByText('Failed to load')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    mockMonitoringResult.mockReturnValue({
      data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<SessionMonitoringPanel sessionId="s1" />);
    expect(screen.getByText('No monitoring data')).toBeInTheDocument();
  });

  it('renders monitoring metrics', () => {
    mockMonitoringResult.mockReturnValue({
      data: {
        sessionId: 's1',
        connectedStudents: 20,
        totalStudents: 25,
        publishedQuestions: 5,
        answeredQuestions: 3,
        participationRate: 60,
        connectionHealth: 'healthy' as const,
      },
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<SessionMonitoringPanel sessionId="s1" />);

    expect(screen.getByText('Session Monitoring')).toBeInTheDocument();
    expect(screen.getByText('20 / 25')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3 / 5')).toBeInTheDocument();
    expect(screen.getAllByText('Healthy').length).toBe(2);
  });

  it('shows degraded health badge', () => {
    mockMonitoringResult.mockReturnValue({
      data: {
        sessionId: 's1',
        connectedStudents: 10,
        totalStudents: 20,
        publishedQuestions: 3,
        answeredQuestions: 1,
        participationRate: 30,
        connectionHealth: 'degraded' as const,
      },
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<SessionMonitoringPanel sessionId="s1" />);
    expect(screen.getAllByText('Degraded').length).toBe(2);
  });
});
