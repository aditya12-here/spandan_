import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BreakdownChart } from '../components/BreakdownChart';

describe('BreakdownChart', () => {
  it('renders breakdown chart when data available', () => {
    render(
      <BreakdownChart
        quickCorrectPercent={60}
        lateCorrectPercent={25}
        quickIncorrectPercent={10}
        lateIncorrectPercent={5}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText('Response Time Breakdown')).toBeInTheDocument();
  });

  it('shows empty state when all breakdown values are null', () => {
    render(
      <BreakdownChart
        quickCorrectPercent={null}
        lateCorrectPercent={null}
        quickIncorrectPercent={null}
        lateIncorrectPercent={null}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText(/not available/i)).toBeInTheDocument();
  });

  it('shows error banner on error', () => {
    render(
      <BreakdownChart
        quickCorrectPercent={null}
        lateCorrectPercent={null}
        quickIncorrectPercent={null}
        lateIncorrectPercent={null}
        isLoading={false}
        error={new Error('Failed')}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText(/failed/i)).toBeInTheDocument();
  });
});
