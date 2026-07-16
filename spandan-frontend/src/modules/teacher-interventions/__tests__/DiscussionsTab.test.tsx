import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockMutate = vi.fn();

vi.mock('../api/queries', () => ({
  useInterventionDiscussions: vi.fn(),
  useCreateDiscussionMutation: () => ({ mutate: mockMutate, isPending: false }),
  useUpdateDiscussionMutation: () => ({ mutate: mockMutate, isPending: false }),
  useDeleteDiscussionMutation: () => ({ mutate: mockMutate, isPending: false }),
}));

import { DiscussionsTab } from '../components/DiscussionsTab';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('DiscussionsTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { useInterventionDiscussions } = require('../api/queries');
    useInterventionDiscussions.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it('shows loading skeleton', () => {
    const { useInterventionDiscussions } = require('../api/queries');
    useInterventionDiscussions.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    expect(document.querySelector('.space-y-3')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    const { useInterventionDiscussions } = require('../api/queries');
    useInterventionDiscussions.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('fail'), refetch: vi.fn() });
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    expect(screen.getByText('Failed to load discussions')).toBeTruthy();
  });

  it('shows empty state when no discussions', () => {
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    expect(screen.getByText('No discussions yet')).toBeTruthy();
  });

  it('shows Create Discussion button', () => {
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    expect(screen.getByText('Create Discussion')).toBeTruthy();
  });

  it('opens create form when Create Discussion clicked', () => {
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Create Discussion'));
    expect(screen.getByText('New Discussion')).toBeTruthy();
  });

  it('renders existing discussions', () => {
    const { useInterventionDiscussions } = require('../api/queries');
    useInterventionDiscussions.mockReturnValue({
      data: [{ id: 'd1', title: 'Topic', body: 'Discussion body', sessionId: 'sess-1', createdAt: '2026-01-01', updatedAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    expect(screen.getByText('Topic')).toBeTruthy();
    expect(screen.getByText('Discussion body')).toBeTruthy();
  });

  it('calls delete mutation when Delete clicked', () => {
    const { useInterventionDiscussions } = require('../api/queries');
    useInterventionDiscussions.mockReturnValue({
      data: [{ id: 'd1', title: 'Topic', body: 'Body', sessionId: 'sess-1', createdAt: '2026-01-01', updatedAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<DiscussionsTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Delete'));
    expect(mockMutate).toHaveBeenCalledWith({ discussionId: 'd1' }, expect.any(Object));
  });
});
