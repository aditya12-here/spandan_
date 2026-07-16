import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatCard } from '../components/StatCard';
import { Target } from 'lucide-react';

describe('StatCard', () => {
  it('renders label and value', () => {
    render(<StatCard label="Accuracy" value="85%" />);
    expect(screen.getByText('Accuracy')).toBeInTheDocument();
    expect(screen.getByText('85%')).toBeInTheDocument();
  });

  it('renders with an icon', () => {
    const { container } = render(<StatCard label="Score" value="42" icon={<Target data-testid="icon" />} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('shows loading skeleton when loading is true', () => {
    const { container } = render(<StatCard label="Accuracy" value="85%" loading />);
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.queryByText('85%')).not.toBeInTheDocument();
  });

  it('shows error state when error is provided', () => {
    render(<StatCard label="Accuracy" value="85%" error="Failed to load" />);
    expect(screen.getByText('Failed to load')).toBeInTheDocument();
    expect(screen.queryByText('85%')).not.toBeInTheDocument();
  });

  it('shows retry button when error and onRetry provided', () => {
    const onRetry = vi.fn();
    render(<StatCard label="Accuracy" value="85%" error="Failed" onRetry={onRetry} />);
    const retryBtn = screen.getByText('Retry');
    retryBtn.click();
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('renders trend indicators', () => {
    const { rerender } = render(<StatCard label="Accuracy" value="85%" trend="up" />);
    expect(screen.getByLabelText('increasing')).toBeInTheDocument();

    rerender(<StatCard label="Accuracy" value="85%" trend="down" />);
    expect(screen.getByLabelText('decreasing')).toBeInTheDocument();

    rerender(<StatCard label="Accuracy" value="85%" trend="neutral" />);
    expect(screen.getByLabelText('stable')).toBeInTheDocument();
  });

  it('renders numeric values correctly', () => {
    render(<StatCard label="Streak" value={5} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });
});
