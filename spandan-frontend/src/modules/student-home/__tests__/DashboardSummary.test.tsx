import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardSummary } from '../components/DashboardSummary';

const mockMetricsResult = vi.fn();

vi.mock('@/modules/student/api', () => ({
  useStudentMetrics: (...args: unknown[]) => mockMetricsResult(...args),
}));

describe('DashboardSummary', () => {
  beforeEach(() => {
    mockMetricsResult.mockReset();
  });

  it('shows loading skeletons when data is loading', () => {
    mockMetricsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<DashboardSummary />);
    const skeletonContainers = container.querySelectorAll('[aria-busy="true"]');
    expect(skeletonContainers.length).toBeGreaterThanOrEqual(3);
  });

  it('shows error state when metrics fail', () => {
    mockMetricsResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('API error'),
      refetch: vi.fn(),
    });
    render(<DashboardSummary />);
    expect(screen.getByText('Failed to load metrics')).toBeInTheDocument();
  });

  it('renders three stat cards when data is available', () => {
    mockMetricsResult.mockReturnValue({
      data: { accuracy: 0.85, participation: 0.72, streak: 5, correctCount: 34, incorrectCount: 6, notAnsweredCount: 2, averageResponseTimeMs: 4500 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    render(<DashboardSummary />);
    expect(screen.getByText('Accuracy')).toBeInTheDocument();
    expect(screen.getByText('Participation')).toBeInTheDocument();
    expect(screen.getByText('Correct Streak')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('72%')).toBeInTheDocument();
    expect(screen.getByText('5 correct')).toBeInTheDocument();
  });

  it('renders dash placeholders when data is null', () => {
    mockMetricsResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    render(<DashboardSummary />);
    const dashes = screen.getAllByText('—');
    expect(dashes.length).toBe(3);
  });
});
