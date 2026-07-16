import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockMutate = vi.fn();

vi.mock('../api/queries', () => ({
  useInterventionResources: vi.fn(),
  useCreateResourceMutation: () => ({ mutate: mockMutate, isPending: false }),
  useDeleteResourceMutation: () => ({ mutate: mockMutate, isPending: false }),
}));

import { ResourcesTab } from '../components/ResourcesTab';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('ResourcesTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { useInterventionResources } = require('../api/queries');
    useInterventionResources.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it('shows loading skeleton', () => {
    const { useInterventionResources } = require('../api/queries');
    useInterventionResources.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    expect(document.querySelector('.space-y-3')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    const { useInterventionResources } = require('../api/queries');
    useInterventionResources.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('fail'), refetch: vi.fn() });
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    expect(screen.getByText('Failed to load resources')).toBeTruthy();
  });

  it('shows empty state when no resources', () => {
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    expect(screen.getByText('No resources yet')).toBeTruthy();
  });

  it('shows Add Resource button', () => {
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    expect(screen.getByText('Add Resource')).toBeTruthy();
  });

  it('opens form when Add Resource clicked', () => {
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Add Resource'));
    expect(screen.getByText('New Resource')).toBeTruthy();
  });

  it('renders existing resources', () => {
    const { useInterventionResources } = require('../api/queries');
    useInterventionResources.mockReturnValue({
      data: [{ id: 'r1', title: 'Worksheet', url: 'https://example.com', type: 'pdf', sessionId: 'sess-1', createdAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    expect(screen.getByText('Worksheet')).toBeTruthy();
    expect(screen.getByText('Type: pdf')).toBeTruthy();
  });

  it('calls delete mutation when Delete clicked', () => {
    const { useInterventionResources } = require('../api/queries');
    useInterventionResources.mockReturnValue({
      data: [{ id: 'r1', title: 'Resource', url: 'https://x.com', type: 'link', sessionId: 'sess-1', createdAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<ResourcesTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Delete'));
    expect(mockMutate).toHaveBeenCalledWith({ resourceId: 'r1' });
  });
});
