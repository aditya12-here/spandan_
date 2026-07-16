import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockMutate = vi.fn();

vi.mock('../api/queries', () => ({
  useInterventionRepeat: vi.fn(),
  useCreateRepeatMutation: () => ({ mutate: mockMutate, isPending: false }),
  useUpdateRepeatMutation: () => ({ mutate: mockMutate, isPending: false }),
  useCancelRepeatMutation: () => ({ mutate: mockMutate, isPending: false }),
}));

vi.mock('@/core/design-system/data-display/status/StatusBadge', () => ({
  StatusBadge: ({ status }: { status: string }) => <span data-testid="status-badge">{status}</span>,
}));

import { RepeatTab } from '../components/RepeatTab';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('RepeatTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { useInterventionRepeat } = require('../api/queries');
    useInterventionRepeat.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it('shows loading skeleton', () => {
    const { useInterventionRepeat } = require('../api/queries');
    useInterventionRepeat.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithProviders(<RepeatTab sessionId="sess-1" />);
    expect(container.querySelector('.h-40')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    const { useInterventionRepeat } = require('../api/queries');
    useInterventionRepeat.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('fail'), refetch: vi.fn() });
    renderWithProviders(<RepeatTab sessionId="sess-1" />);
    expect(screen.getByText('Failed to load repeat session')).toBeTruthy();
  });

  it('renders form with Schedule button when no repeat exists', () => {
    renderWithProviders(<RepeatTab sessionId="sess-1" />);
    expect(screen.getByText('Repeat Session')).toBeTruthy();
    expect(screen.getByText('Schedule')).toBeTruthy();
  });

  it('shows Update button when repeat exists', () => {
    const { useInterventionRepeat } = require('../api/queries');
    useInterventionRepeat.mockReturnValue({
      data: { sessionId: 'sess-1', originalDate: '2026-01-01', repeatDate: '2026-01-15T00:00:00.000Z', status: 'scheduled', notes: 'Review' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<RepeatTab sessionId="sess-1" />);
    expect(screen.getByText('Update')).toBeTruthy();
  });

  it('shows Cancel button for scheduled repeat', () => {
    const { useInterventionRepeat } = require('../api/queries');
    useInterventionRepeat.mockReturnValue({
      data: { sessionId: 'sess-1', originalDate: '2026-01-01', repeatDate: '2026-01-15T00:00:00.000Z', status: 'scheduled', notes: '' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<RepeatTab sessionId="sess-1" />);
    expect(screen.getByText('Cancel')).toBeTruthy();
  });

  it('calls cancel mutation when Cancel clicked', () => {
    const { useInterventionRepeat } = require('../api/queries');
    useInterventionRepeat.mockReturnValue({
      data: { sessionId: 'sess-1', originalDate: '2026-01-01', repeatDate: '2026-01-15T00:00:00.000Z', status: 'scheduled', notes: '' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<RepeatTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(mockMutate).toHaveBeenCalledWith({ sessionId: 'sess-1' });
  });
});
