import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CreateSessionDialog } from '../components/CreateSessionDialog';

vi.mock('@/modules/teacher/api', () => ({
  useCreateSessionMutation: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ id: 'new-sess' }),
    isPending: false,
  }),
}));

vi.mock('@/modules/authentication/store', () => ({
  useAuthStore: Object.assign(
    (selector: any) => selector({ user: { userId: 'teacher-1' } }),
    { getState: () => ({ user: { userId: 'teacher-1' } }) },
  ),
}));

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('CreateSessionDialog', () => {
  it('renders dialog when open', () => {
    renderWithProviders(<CreateSessionDialog open={true} onClose={vi.fn()} />);
    expect(screen.getByText('Create Session')).toBeTruthy();
  });

  it('does not render when closed', () => {
    renderWithProviders(<CreateSessionDialog open={false} onClose={vi.fn()} />);
    expect(screen.queryByText('Create Session')).toBeNull();
  });

  it('renders form fields', () => {
    renderWithProviders(<CreateSessionDialog open={true} onClose={vi.fn()} />);
    expect(screen.getByLabelText('Session Title')).toBeTruthy();
  });

  it('shows error when submitting with empty title', () => {
    renderWithProviders(<CreateSessionDialog open={true} onClose={vi.fn()} />);
    fireEvent.click(screen.getByText('Create Session'));
    expect(screen.getByText('Title is required')).toBeTruthy();
  });

  it('calls onClose when Cancel is clicked', () => {
    const onClose = vi.fn();
    renderWithProviders(<CreateSessionDialog open={true} onClose={onClose} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalled();
  });
});
