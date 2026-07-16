import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { IncidentMonitorTable } from '../components/IncidentMonitorTable';

const mockIncidentsResult = vi.fn();

vi.mock('../hooks/useIncidents', () => ({
  useIncidents: (...args: unknown[]) => mockIncidentsResult(...args),
}));

describe('IncidentMonitorTable', () => {
  beforeEach(() => {
    mockIncidentsResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockIncidentsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<IncidentMonitorTable />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockIncidentsResult.mockReturnValue({
      data: undefined, isLoading: false, isError: true, error: new Error('Failed'), refetch: vi.fn(),
    });
    render(<IncidentMonitorTable />);
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('shows empty state', () => {
    mockIncidentsResult.mockReturnValue({
      data: { items: [], total: 0 }, isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<IncidentMonitorTable />);
    expect(screen.getByText('No recent incidents')).toBeInTheDocument();
  });

  it('renders incident entries', () => {
    mockIncidentsResult.mockReturnValue({
      data: {
        items: [
          { id: '1', type: 'service_failure', message: 'Auth service is down', service: 'Auth', severity: 'critical', timestamp: new Date().toISOString(), resolvedAt: null },
          { id: '2', type: 'websocket_failure', message: 'WS connection lost', service: 'Polling', severity: 'warning', timestamp: new Date().toISOString(), resolvedAt: new Date().toISOString() },
        ],
        total: 2,
      },
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<IncidentMonitorTable />);

    expect(screen.getByText('Service Failure')).toBeInTheDocument();
    expect(screen.getByText('WebSocket Failure')).toBeInTheDocument();
    expect(screen.getByText('Auth service is down')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });
});
