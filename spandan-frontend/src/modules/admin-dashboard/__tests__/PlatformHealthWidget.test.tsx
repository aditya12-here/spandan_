import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PlatformHealthWidget } from '../components/PlatformHealthWidget';

const mockHealthResult = vi.fn();

vi.mock('../hooks/usePlatformHealth', () => ({
  usePlatformHealth: (...args: unknown[]) => mockHealthResult(...args),
}));

describe('PlatformHealthWidget', () => {
  beforeEach(() => {
    mockHealthResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockHealthResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<PlatformHealthWidget />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockHealthResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Failed to load health data'),
      refetch: vi.fn(),
    });
    render(<PlatformHealthWidget />);
    expect(screen.getByText('Failed to load health data')).toBeInTheDocument();
  });

  it('shows empty state when no services', () => {
    mockHealthResult.mockReturnValue({
      data: { services: [], summary: 'UP' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    render(<PlatformHealthWidget />);
    expect(screen.getByText('No health data')).toBeInTheDocument();
  });

  it('renders service entries', () => {
    mockHealthResult.mockReturnValue({
      data: {
        services: [
          { name: 'Auth Service', status: 'UP', lastUpdated: new Date().toISOString() },
          { name: 'Polling Service', status: 'DOWN', lastUpdated: new Date().toISOString() },
          { name: 'Analytics Service', status: 'DEGRADED', lastUpdated: new Date().toISOString() },
        ],
        summary: 'DEGRADED',
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    render(<PlatformHealthWidget />);

    expect(screen.getByText('Platform Health')).toBeInTheDocument();
    expect(screen.getByText('Auth Service')).toBeInTheDocument();
    expect(screen.getByText('Polling Service')).toBeInTheDocument();
    expect(screen.getByText('Analytics Service')).toBeInTheDocument();
    expect(screen.getAllByText('DEGRADED').length).toBeGreaterThanOrEqual(1);
  });

  it('displays retry button on error', () => {
    const refetch = vi.fn();
    mockHealthResult.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Failed to load health data'),
      refetch,
    });
    render(<PlatformHealthWidget />);
    const retryBtn = screen.getByText('Retry');
    retryBtn.click();
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
