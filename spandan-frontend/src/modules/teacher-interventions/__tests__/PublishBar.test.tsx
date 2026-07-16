import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PublishBar } from '../components/PublishBar';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('PublishBar', () => {
  it('renders nothing when no sessionId', () => {
    const { container } = renderWithProviders(
      <PublishBar sessionId={null} isPublished={false} isPublishing={false} onPublish={vi.fn()} hasContent={false} />,
    );
    expect(container.innerHTML).toBe('');
  });

  it('shows published state', () => {
    renderWithProviders(
      <PublishBar sessionId="sess-1" isPublished={true} isPublishing={false} onPublish={vi.fn()} hasContent={true} />,
    );
    expect(screen.getByText('Published')).toBeTruthy();
    expect(screen.getByText(/interventions are visible to students/)).toBeTruthy();
  });

  it('shows unpublished state with Publish button', () => {
    renderWithProviders(
      <PublishBar sessionId="sess-1" isPublished={false} isPublishing={false} onPublish={vi.fn()} hasContent={true} />,
    );
    expect(screen.getByText(/Interventions are not yet visible/)).toBeTruthy();
    expect(screen.getByText('Publish')).toBeTruthy();
  });

  it('disables Publish button when no content', () => {
    renderWithProviders(
      <PublishBar sessionId="sess-1" isPublished={false} isPublishing={false} onPublish={vi.fn()} hasContent={false} />,
    );
    expect(screen.getByText('Publish')).toBeDisabled();
  });

  it('shows loading state on Publish button when publishing', () => {
    renderWithProviders(
      <PublishBar sessionId="sess-1" isPublished={false} isPublishing={true} onPublish={vi.fn()} hasContent={true} />,
    );
    expect(screen.getByText('Publish')).toBeDisabled();
  });

  it('calls onPublish when Publish clicked', () => {
    const onPublish = vi.fn();
    renderWithProviders(
      <PublishBar sessionId="sess-1" isPublished={false} isPublishing={false} onPublish={onPublish} hasContent={true} />,
    );
    fireEvent.click(screen.getByText('Publish'));
    expect(onPublish).toHaveBeenCalled();
  });
});
