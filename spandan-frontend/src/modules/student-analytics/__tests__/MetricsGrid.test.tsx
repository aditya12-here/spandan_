import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MetricsGrid } from '../components/MetricsGrid';

describe('MetricsGrid', () => {
  it('renders four metric cards with values', () => {
    render(
      <MetricsGrid
        accuracy={85}
        participation={72}
        avgResponseTimeMs={1200}
        streak={5}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText('Accuracy')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
    expect(screen.getByText('Participation')).toBeInTheDocument();
    expect(screen.getByText('72%')).toBeInTheDocument();
  });

  it('shows loading skeletons', () => {
    const { container } = render(
      <MetricsGrid
        accuracy={0}
        participation={0}
        avgResponseTimeMs={0}
        streak={0}
        isLoading={true}
        error={null}
      />,
    );
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('shows error banner on error', () => {
    render(
      <MetricsGrid
        accuracy={0}
        participation={0}
        avgResponseTimeMs={0}
        streak={0}
        isLoading={false}
        error={new Error('Failed')}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText(/failed/i)).toBeInTheDocument();
  });
});
