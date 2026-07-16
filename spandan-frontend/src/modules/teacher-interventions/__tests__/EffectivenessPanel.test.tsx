import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('../api/queries', () => ({
  useEffectiveness: vi.fn(),
}));

import { EffectivenessPanel } from '../components/EffectivenessPanel';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('EffectivenessPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when no sessionId', () => {
    const { container } = renderWithProviders(<EffectivenessPanel sessionId={null} />);
    expect(container.innerHTML).toBe('');
  });

  it('shows loading skeleton', () => {
    const { useEffectiveness } = require('../api/queries');
    useEffectiveness.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<EffectivenessPanel sessionId="sess-1" />);
    expect(screen.getByText('Effectiveness')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    const { useEffectiveness } = require('../api/queries');
    useEffectiveness.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('fail'), refetch: vi.fn() });
    renderWithProviders(<EffectivenessPanel sessionId="sess-1" />);
    expect(screen.getByText('Failed to load effectiveness metrics')).toBeTruthy();
  });

  it('shows no data message when metrics null', () => {
    const { useEffectiveness } = require('../api/queries');
    useEffectiveness.mockReturnValue({ data: null, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<EffectivenessPanel sessionId="sess-1" />);
    expect(screen.getByText('No effectiveness data available yet.')).toBeTruthy();
  });

  it('renders effectiveness metrics', () => {
    const { useEffectiveness } = require('../api/queries');
    useEffectiveness.mockReturnValue({
      data: {
        sessionId: 'sess-1',
        interventionTypes: ['notes', 'resources'],
        publishedAt: '2026-01-15T10:00:00.000Z',
        metrics: {
          studentReached: 15,
          acknowledgementRate: 0.8,
          accuracyImprovement: 5,
          participationChange: 3,
          repeatSessionAttendance: 10,
        },
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<EffectivenessPanel sessionId="sess-1" />);
    expect(screen.getByText('Effectiveness')).toBeTruthy();
    expect(screen.getByText('Acknowledgement Rate')).toBeTruthy();
    expect(screen.getByText('80.0%')).toBeTruthy();
    expect(screen.getByText('Students Reached')).toBeTruthy();
    expect(screen.getByText('15')).toBeTruthy();
    expect(screen.getByText('Accuracy Improvement')).toBeTruthy();
    expect(screen.getByText('+5pp')).toBeTruthy();
    expect(screen.getByText('Participation Change')).toBeTruthy();
    expect(screen.getByText('+3pp')).toBeTruthy();
    expect(screen.getByText('Repeat Attendance')).toBeTruthy();
    expect(screen.getByText('10')).toBeTruthy();
  });

  it('handles low acknowledgement rate color', () => {
    const { useEffectiveness } = require('../api/queries');
    useEffectiveness.mockReturnValue({
      data: {
        sessionId: 'sess-1',
        interventionTypes: ['notes'],
        publishedAt: '2026-01-15T10:00:00.000Z',
        metrics: { studentReached: 5, acknowledgementRate: 0.2, accuracyImprovement: null, participationChange: null, repeatSessionAttendance: null },
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<EffectivenessPanel sessionId="sess-1" />);
    expect(screen.getByText('20.0%')).toBeTruthy();
    expect(screen.getByText('5')).toBeTruthy();
  });
});
