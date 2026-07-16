import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { TeacherSessions } from '../TeacherSessions';

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: () => ({
    data: { items: [], total: 0, page: 1, pageSize: 20 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
  useStartSessionMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useEndSessionMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useCreateSessionMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/modules/authentication/store', () => ({
  useAuthStore: Object.assign(
    (selector: any) => selector({ user: { userId: 'teacher-1' } }),
    { getState: () => ({ user: { userId: 'teacher-1' } }) },
  ),
}));

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherSessions', () => {
  it('renders page title', () => {
    renderWithProviders(<TeacherSessions />);
    expect(screen.getByText('Sessions')).toBeTruthy();
  });

  it('renders Create Session button', () => {
    renderWithProviders(<TeacherSessions />);
    expect(screen.getByText('Create Session')).toBeTruthy();
  });

  it('shows empty state when no sessions', () => {
    renderWithProviders(<TeacherSessions />);
    expect(screen.getByText('No sessions yet')).toBeTruthy();
  });

  it('renders error banner on error', () => {
    vi.mocked(require('@/modules/teacher/api').useSessionsList).mockReturnValueOnce({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Failed to fetch'),
      refetch: vi.fn(),
    });
    renderWithProviders(<TeacherSessions />);
    expect(screen.getByText('Failed to load sessions')).toBeTruthy();
  });
});
