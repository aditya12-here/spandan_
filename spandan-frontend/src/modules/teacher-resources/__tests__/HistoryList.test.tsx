import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryList } from '../components/HistoryList';
import type { ResourceVersionDTO } from '../types';

const mockEntries: ResourceVersionDTO[] = [
  { id: 'h1', resourceId: 'r1', title: 'Worksheet', description: '', type: 'pdf', url: 'https://example.com', changedBy: 'teacher-1', changedAt: '2026-01-15T10:00:00.000Z', changeType: 'created' },
  { id: 'h2', resourceId: 'r1', title: 'Worksheet', description: 'Updated', type: 'pdf', url: 'https://example.com', changedBy: 'teacher-1', changedAt: '2026-01-16T10:00:00.000Z', changeType: 'updated' },
];

describe('HistoryList', () => {
  it('renders loading skeletons', () => {
    const { container } = render(<HistoryList entries={undefined} isLoading={true} error={null} />);
    const skeletons = container.querySelectorAll('.h-16');
    expect(skeletons.length).toBeGreaterThanOrEqual(5);
  });

  it('renders error banner on error', () => {
    render(<HistoryList entries={undefined} isLoading={false} error={new Error('Failed to fetch')} onRetry={vi.fn()} />);
    expect(screen.getByText('Failed to load history')).toBeTruthy();
  });

  it('renders error message text', () => {
    render(<HistoryList entries={undefined} isLoading={false} error={new Error('Network error')} onRetry={vi.fn()} />);
    expect(screen.getByText('Network error')).toBeTruthy();
  });

  it('renders Retry button when onRetry provided', () => {
    const onRetry = vi.fn();
    render(<HistoryList entries={undefined} isLoading={false} error={new Error('fail')} onRetry={onRetry} />);
    fireEvent.click(screen.getByText('Retry'));
    expect(onRetry).toHaveBeenCalled();
  });

  it('shows empty state when no entries', () => {
    render(<HistoryList entries={[]} isLoading={false} error={null} />);
    expect(screen.getByText('No changes recorded')).toBeTruthy();
  });

  it('renders history entries', () => {
    render(<HistoryList entries={mockEntries} isLoading={false} error={null} />);
    expect(screen.getAllByText('Worksheet').length).toBe(2);
  });

  it('renders change type badges', () => {
    render(<HistoryList entries={mockEntries} isLoading={false} error={null} />);
    expect(screen.getByText('Created')).toBeTruthy();
    expect(screen.getByText('Updated')).toBeTruthy();
  });
});
