import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockMutate = vi.fn();
const mockMutateAsync = vi.fn();

vi.mock('../api/queries', () => ({
  useInterventionNotes: vi.fn(),
  useCreateNoteMutation: () => ({ mutate: mockMutate, isPending: false }),
  useUpdateNoteMutation: () => ({ mutate: mockMutate, isPending: false }),
  useDeleteNoteMutation: () => ({ mutate: mockMutate, isPending: false }),
}));

import { NotesTab } from '../components/NotesTab';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('NotesTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const { useInterventionNotes } = require('../api/queries');
    useInterventionNotes.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it('shows loading skeleton', () => {
    const { useInterventionNotes } = require('../api/queries');
    useInterventionNotes.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    expect(document.querySelector('.space-y-3')).toBeTruthy();
  });

  it('shows error banner on error', () => {
    const { useInterventionNotes } = require('../api/queries');
    useInterventionNotes.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('fail'), refetch: vi.fn() });
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    expect(screen.getByText('Failed to load notes')).toBeTruthy();
  });

  it('shows empty state when no notes', () => {
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    expect(screen.getByText('No notes yet')).toBeTruthy();
  });

  it('shows Create Note button', () => {
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    expect(screen.getByText('Create Note')).toBeTruthy();
  });

  it('opens create form when Create Note clicked', () => {
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Create Note'));
    expect(screen.getByText('New Note')).toBeTruthy();
  });

  it('renders existing notes', () => {
    const { useInterventionNotes } = require('../api/queries');
    useInterventionNotes.mockReturnValue({
      data: [{ id: 'n1', title: 'Key Concepts', content: 'Review chapters 1-3', sessionId: 'sess-1', createdAt: '2026-01-01', updatedAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    expect(screen.getByText('Key Concepts')).toBeTruthy();
    expect(screen.getByText('Review chapters 1-3')).toBeTruthy();
  });

  it('renders Edit and Delete buttons per note', () => {
    const { useInterventionNotes } = require('../api/queries');
    useInterventionNotes.mockReturnValue({
      data: [{ id: 'n1', title: 'Note', content: 'Content', sessionId: 'sess-1', createdAt: '2026-01-01', updatedAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    expect(screen.getByText('Edit')).toBeTruthy();
    expect(screen.getByText('Delete')).toBeTruthy();
  });

  it('calls delete mutation when Delete clicked', () => {
    const { useInterventionNotes } = require('../api/queries');
    useInterventionNotes.mockReturnValue({
      data: [{ id: 'n1', title: 'Note', content: 'Content', sessionId: 'sess-1', createdAt: '2026-01-01', updatedAt: '2026-01-01' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<NotesTab sessionId="sess-1" />);
    fireEvent.click(screen.getByText('Delete'));
    expect(mockMutate).toHaveBeenCalledWith({ noteId: 'n1' }, expect.any(Object));
  });
});
