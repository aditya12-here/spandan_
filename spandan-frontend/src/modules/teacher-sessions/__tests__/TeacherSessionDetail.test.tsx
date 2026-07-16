import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TeacherSessionDetail } from '../TeacherSessionDetail';

vi.mock('@/modules/teacher/api', () => ({
  useSessionDetail: () => ({
    data: {
      id: 'sess-1',
      title: 'Chapter 5 Review',
      courseId: 'math-101',
      teacherId: 'teacher-1',
      startsAt: '2026-07-15T10:00:00.000Z',
      endsAt: null,
      status: 'scheduled',
      questionCount: 10,
    },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
  useStartSessionMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useEndSessionMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

function renderWithProviders(ui: React.ReactElement, { route = '/teacher/sessions/sess-1' } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/teacher/sessions/:sessionId" element={ui} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherSessionDetail', () => {
  it('renders session title', () => {
    renderWithProviders(<TeacherSessionDetail />);
    expect(screen.getByText('Chapter 5 Review')).toBeTruthy();
  });

  it('renders course ID', () => {
    renderWithProviders(<TeacherSessionDetail />);
    expect(screen.getByText(/math-101/)).toBeTruthy();
  });

  it('renders question count', () => {
    renderWithProviders(<TeacherSessionDetail />);
    expect(screen.getByText(/10/)).toBeTruthy();
  });

  it('renders Start Session button for scheduled session', () => {
    renderWithProviders(<TeacherSessionDetail />);
    expect(screen.getByText('Start Session')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    vi.mocked(require('@/modules/teacher/api').useSessionDetail).mockReturnValueOnce({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error('Not found'),
      refetch: vi.fn(),
    });
    renderWithProviders(<TeacherSessionDetail />);
    expect(screen.getByText('Failed to load session')).toBeTruthy();
  });

  it('shows not found state when session is null', () => {
    vi.mocked(require('@/modules/teacher/api').useSessionDetail).mockReturnValueOnce({
      data: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<TeacherSessionDetail />);
    expect(screen.getByText('Session not found')).toBeTruthy();
  });
});
