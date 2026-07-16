import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: () => ({
    data: { items: [], total: 0, page: 1, pageSize: 20 },
    isLoading: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock('../api/queries', () => ({
  useInterventionNotes: () => ({ data: [], isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useCreateNoteMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateNoteMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteNoteMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useInterventionDiscussions: () => ({ data: [], isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useCreateDiscussionMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateDiscussionMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteDiscussionMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useInterventionResources: () => ({ data: [], isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useCreateResourceMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteResourceMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useInterventionRepeat: () => ({ data: null, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useCreateRepeatMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateRepeatMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useCancelRepeatMutation: () => ({ mutate: vi.fn(), isPending: false }),
  usePublishMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useAcknowledgements: () => ({ data: null, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useEffectiveness: () => ({ data: null, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
}));

import { TeacherInterventions } from '../TeacherInterventions';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherInterventions', () => {
  it('renders page title', () => {
    renderWithProviders(<TeacherInterventions />);
    expect(screen.getByText('Interventions')).toBeTruthy();
  });

  it('renders page subtitle', () => {
    renderWithProviders(<TeacherInterventions />);
    expect(screen.getByText('Create, manage, and publish learning interventions for your sessions.')).toBeTruthy();
  });

  it('shows empty state when no session selected', () => {
    renderWithProviders(<TeacherInterventions />);
    expect(screen.getByText('Select a Session')).toBeTruthy();
  });
});
