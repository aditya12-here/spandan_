import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PlatformHealthCard } from '../components/PlatformHealthCard';

const mockHealthResult = vi.fn();

vi.mock('../hooks/usePlatformHealth', () => ({
  usePlatformHealth: (...args: unknown[]) => mockHealthResult(...args),
}));

describe('PlatformHealthCard', () => {
  beforeEach(() => {
    mockHealthResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockHealthResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<PlatformHealthCard />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockHealthResult.mockReturnValue({
      data: undefined, isLoading: false, isError: true, error: new Error('Failed to load health data'), refetch: vi.fn(),
    });
    render(<PlatformHealthCard />);
    expect(screen.getByText('Failed to load health data')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('shows empty state when no services', () => {
    mockHealthResult.mockReturnValue({
      data: { services: [], summary: 'UP' }, isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<PlatformHealthCard />);
    expect(screen.getByText('No health data')).toBeInTheDocument();
  });

  it('renders service entries', () => {
    mockHealthResult.mockReturnValue({
      data: {
        services: [
          { name: 'Auth Service', status: 'UP', lastUpdated: new Date().toISOString() },
          { name: 'Polling Service', status: 'DOWN', lastUpdated: new Date().toISOString() },
        ],
        summary: 'DOWN',
      },
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<PlatformHealthCard />);

    expect(screen.getByText('Platform Health')).toBeInTheDocument();
    expect(screen.getByText('Auth Service')).toBeInTheDocument();
    expect(screen.getByText('Polling Service')).toBeInTheDocument();
    expect(screen.getAllByText('DOWN').length).toBe(2);
  });

  it('calls refetch on retry', () => {
    const refetch = vi.fn();
    mockHealthResult.mockReturnValue({
      data: undefined, isLoading: false, isError: true, error: new Error('Failed'), refetch,
    });
    render(<PlatformHealthCard />);
    screen.getByText('Retry').click();
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
