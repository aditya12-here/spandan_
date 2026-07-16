import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../api/queries', () => ({
  useAcknowledgements: vi.fn(),
}));

import { AcknowledgementsPanel } from '../components/AcknowledgementsPanel';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('AcknowledgementsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when no sessionId', () => {
    const { container } = renderWithProviders(<AcknowledgementsPanel sessionId={null} />);
    expect(container.innerHTML).toBe('');
  });

  it('shows loading skeleton', () => {
    const { useAcknowledgements } = require('../api/queries');
    useAcknowledgements.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<AcknowledgementsPanel sessionId="sess-1" />);
    expect(screen.getByText('Student Acknowledgements')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    const { useAcknowledgements } = require('../api/queries');
    useAcknowledgements.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('fail'), refetch: vi.fn() });
    renderWithProviders(<AcknowledgementsPanel sessionId="sess-1" />);
    expect(screen.getByText('Failed to load acknowledgements')).toBeTruthy();
  });

  it('shows empty state when no data', () => {
    const { useAcknowledgements } = require('../api/queries');
    useAcknowledgements.mockReturnValue({ data: null, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<AcknowledgementsPanel sessionId="sess-1" />);
    expect(screen.getByText('No Acknowledgements')).toBeTruthy();
  });

  it('shows empty state when acknowledgements array is empty', () => {
    const { useAcknowledgements } = require('../api/queries');
    useAcknowledgements.mockReturnValue({
      data: { sessionId: 'sess-1', totalStudents: 0, acknowledgements: [] },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<AcknowledgementsPanel sessionId="sess-1" />);
    expect(screen.getByText('No Acknowledgements')).toBeTruthy();
  });

  it('renders acknowledgement data', () => {
    const { useAcknowledgements } = require('../api/queries');
    useAcknowledgements.mockReturnValue({
      data: {
        sessionId: 'sess-1',
        totalStudents: 20,
        acknowledgements: [
          { option: 'REPEAT_SESSION_REQUIRED' as const, count: 5, percentage: 25 },
          { option: 'NOTES_ARE_SUFFICIENT' as const, count: 10, percentage: 50 },
        ],
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<AcknowledgementsPanel sessionId="sess-1" />);
    expect(screen.getByText('Student Acknowledgements')).toBeTruthy();
    expect(screen.getByText('20 total students')).toBeTruthy();
    expect(screen.getByText('Repeat Session Required')).toBeTruthy();
    expect(screen.getByText('Notes Are Sufficient')).toBeTruthy();
    expect(screen.getByText('5 (25.0)%')).toBeTruthy();
    expect(screen.getByText('10 (50.0)%')).toBeTruthy();
  });
});
