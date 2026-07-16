import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';

vi.mock('../hooks/useResourceSession', () => ({
  useResourceSession: vi.fn(),
}));

vi.mock('../hooks/useResourceFilters', () => ({
  useResourceFilters: vi.fn(),
}));

vi.mock('../api/queries', () => ({
  useResources: vi.fn(),
  useResourceCategories: vi.fn(),
  usePublishStatus: vi.fn(),
  useCreateResourceMutation: () => ({ mutateAsync: vi.fn() }),
  useUpdateResourceMutation: () => ({ mutateAsync: vi.fn() }),
  useDeleteResourceMutation: () => ({ mutateAsync: vi.fn() }),
  usePublishResourceMutation: () => ({ mutateAsync: vi.fn() }),
  useUnpublishResourceMutation: () => ({ mutateAsync: vi.fn() }),
  usePublishAllResourcesMutation: () => ({ mutateAsync: vi.fn() }),
  useUnpublishAllResourcesMutation: () => ({ mutateAsync: vi.fn() }),
}));

import { TeacherResources } from '../TeacherResources';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherResources', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { useResourceSession } = require('../hooks/useResourceSession');
    const { useResourceFilters } = require('../hooks/useResourceFilters');
    const { useResources, useResourceCategories, usePublishStatus } = require('../api/queries');

    useResourceSession.mockReturnValue({
      sessions: [],
      selectedSessionId: null,
      selectSession: vi.fn(),
      isLoading: false,
    });

    useResourceFilters.mockReturnValue({
      search: '',
      setSearch: vi.fn(),
      filters: {},
      categoryId: undefined,
      setCategoryId: vi.fn(),
      type: 'all',
      setType: vi.fn(),
      publishStatus: 'all',
      setPublishStatus: vi.fn(),
      resetFilters: vi.fn(),
    });

    useResources.mockReturnValue({
      data: [],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    useResourceCategories.mockReturnValue({
      data: [],
      isLoading: false,
    });

    usePublishStatus.mockReturnValue({
      data: null,
    });
  });

  it('renders page title', () => {
    renderWithProviders(<TeacherResources />);
    expect(screen.getByText('Resources')).toBeTruthy();
  });

  it('renders page subtitle', () => {
    renderWithProviders(<TeacherResources />);
    expect(screen.getByText('Manage shared materials and reference docs for your sessions.')).toBeTruthy();
  });

  it('renders Add Resource button', () => {
    renderWithProviders(<TeacherResources />);
    expect(screen.getByText('Add Resource')).toBeTruthy();
  });

  it('shows empty state when no session selected', () => {
    renderWithProviders(<TeacherResources />);
    expect(screen.getByText('Select a session')).toBeTruthy();
  });

  it('shows loading skeletons when loading', () => {
    const { useResourceSession } = require('../hooks/useResourceSession');
    useResourceSession.mockReturnValue({
      sessions: [],
      selectedSessionId: null,
      selectSession: vi.fn(),
      isLoading: true,
    });

    const { container } = renderWithProviders(<TeacherResources />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThanOrEqual(6);
  });

  it('shows error banner on error', () => {
    const { useResourceSession } = require('../hooks/useResourceSession');
    useResourceSession.mockReturnValue({
      sessions: [{ id: 's1', title: 'Session 1' }],
      selectedSessionId: 's1',
      selectSession: vi.fn(),
      isLoading: false,
    });

    const { useResources } = require('../api/queries');
    useResources.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed'),
      refetch: vi.fn(),
    });

    renderWithProviders(<TeacherResources />);
    expect(screen.getByText('Failed to load resources')).toBeTruthy();
  });
});
