import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../hooks/useResourceSession', () => ({
  useResourceSession: vi.fn(),
}));

vi.mock('../api/queries', () => ({
  useResourceHistory: vi.fn(),
}));

import { TeacherResourcesHistory } from '../TeacherResourcesHistory';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherResourcesHistory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { useResourceSession } = require('../hooks/useResourceSession');
    const { useResourceHistory } = require('../api/queries');

    useResourceSession.mockReturnValue({
      sessions: [],
      selectedSessionId: null,
      selectSession: vi.fn(),
      isLoading: false,
    });

    useResourceHistory.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it('renders page title', () => {
    renderWithProviders(<TeacherResourcesHistory />);
    expect(screen.getByText('Resource History')).toBeTruthy();
  });

  it('renders page subtitle', () => {
    renderWithProviders(<TeacherResourcesHistory />);
    expect(screen.getByText('Change log for all resource modifications across sessions.')).toBeTruthy();
  });

  it('shows prompt when no session selected', () => {
    renderWithProviders(<TeacherResourcesHistory />);
    expect(screen.getByText('Select a session to view resource history.')).toBeTruthy();
  });

  it('shows history list when session selected', () => {
    const { useResourceSession } = require('../hooks/useResourceSession');
    useResourceSession.mockReturnValue({
      sessions: [{ id: 's1', title: 'Session 1' }],
      selectedSessionId: 's1',
      selectSession: vi.fn(),
      isLoading: false,
    });

    renderWithProviders(<TeacherResourcesHistory />);
    expect(screen.getByText('Filter by session')).toBeTruthy();
  });

  it('shows empty state when no history entries', () => {
    const { useResourceSession } = require('../hooks/useResourceSession');
    useResourceSession.mockReturnValue({
      sessions: [{ id: 's1', title: 'Session 1' }],
      selectedSessionId: 's1',
      selectSession: vi.fn(),
      isLoading: false,
    });

    renderWithProviders(<TeacherResourcesHistory />);
    expect(screen.getByText('No changes recorded')).toBeTruthy();
  });
});
