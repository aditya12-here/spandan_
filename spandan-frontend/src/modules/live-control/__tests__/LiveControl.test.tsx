import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/core/design-system/components/Toast/Toast';
import { LiveControl } from '../LiveControl';

const mockSessionsResult = vi.fn();
const mockHealthResult = vi.fn();
const mockIncidentsResult = vi.fn();
const mockAuditResult = vi.fn();

vi.mock('../hooks/useActiveSessions', () => ({
  useActiveSessions: (...args: unknown[]) => mockSessionsResult(...args),
}));
vi.mock('../hooks/usePlatformHealth', () => ({
  usePlatformHealth: (...args: unknown[]) => mockHealthResult(...args),
}));
vi.mock('../hooks/useIncidents', () => ({
  useIncidents: (...args: unknown[]) => mockIncidentsResult(...args),
}));
vi.mock('../hooks/useAuditLog', () => ({
  useAuditLog: (...args: unknown[]) => mockAuditResult(...args),
}));
vi.mock('../hooks/useBroadcast', () => ({
  useBroadcast: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('../hooks/useEmergencyTermination', () => ({
  useEmergencyTermination: () => ({ mutate: vi.fn(), isPending: false }),
}));

const emptyData = { data: [], isLoading: false, isError: false, error: null, refetch: vi.fn() };
const emptyHealth = { data: { services: [], summary: 'UP' }, isLoading: false, isError: false, error: null, refetch: vi.fn() };
const emptyIncidents = { data: { items: [], total: 0 }, isLoading: false, isError: false, error: null, refetch: vi.fn() };
const emptyAudit = { data: { items: [], total: 0, page: 1, pageSize: 20 }, isLoading: false, isError: false, error: null, refetch: vi.fn() };

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <LiveControl />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('LiveControl page', () => {
  beforeEach(() => {
    mockSessionsResult.mockReset();
    mockHealthResult.mockReset();
    mockIncidentsResult.mockReset();
    mockAuditResult.mockReset();
  });

  it('renders page header and action buttons', () => {
    mockSessionsResult.mockReturnValue(emptyData);
    mockHealthResult.mockReturnValue(emptyHealth);
    mockIncidentsResult.mockReturnValue(emptyIncidents);
    mockAuditResult.mockReturnValue(emptyAudit);

    renderPage();

    expect(screen.getByRole('main', { name: 'Live quiz control' })).toBeInTheDocument();
    expect(screen.getByText('Live Quiz Control')).toBeInTheDocument();
    expect(screen.getByText('Broadcast')).toBeInTheDocument();
    expect(screen.getByText('Emergency Termination')).toBeInTheDocument();
  });

  it('renders all sections', () => {
    mockSessionsResult.mockReturnValue(emptyData);
    mockHealthResult.mockReturnValue(emptyHealth);
    mockIncidentsResult.mockReturnValue(emptyIncidents);
    mockAuditResult.mockReturnValue(emptyAudit);

    renderPage();

    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
    expect(screen.getByText('Platform Health')).toBeInTheDocument();
    expect(screen.getByText('Incidents')).toBeInTheDocument();
    expect(screen.getByText('Audit Log')).toBeInTheDocument();
  });

  it('enables broadcast button', () => {
    mockSessionsResult.mockReturnValue(emptyData);
    mockHealthResult.mockReturnValue(emptyHealth);
    mockIncidentsResult.mockReturnValue(emptyIncidents);
    mockAuditResult.mockReturnValue(emptyAudit);

    renderPage();
    expect(screen.getByText('Broadcast')).toBeEnabled();
  });

  it('disables emergency button when no session selected', () => {
    mockSessionsResult.mockReturnValue(emptyData);
    mockHealthResult.mockReturnValue(emptyHealth);
    mockIncidentsResult.mockReturnValue(emptyIncidents);
    mockAuditResult.mockReturnValue(emptyAudit);

    renderPage();
    expect(screen.getByText('Emergency Termination')).toBeDisabled();
  });
});
