import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TrendChart } from '../components/TrendChart';

describe('TrendChart', () => {
  it('renders chart with data', () => {
    const data = [
      { date: '2026-01-01', accuracy: 80, participation: 70, averageResponseTimeMs: 2000 },
      { date: '2026-01-02', accuracy: 85, participation: 75, averageResponseTimeMs: 1800 },
    ];
    render(<TrendChart data={data} isLoading={false} error={null} />);
    expect(screen.getByText('Performance Trends')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<TrendChart data={[]} isLoading={false} error={null} />);
    expect(screen.getByText(/no trend data/i)).toBeInTheDocument();
  });

  it('shows error banner on error', () => {
    render(
      <TrendChart
        data={undefined}
        isLoading={false}
        error={new Error('Failed')}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText(/failed/i)).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    const { container } = render(<TrendChart data={undefined} isLoading={true} error={null} />);
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });
});
