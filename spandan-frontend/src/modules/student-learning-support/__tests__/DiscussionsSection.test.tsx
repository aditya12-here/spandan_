import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DiscussionsSection } from '../components/DiscussionsSection';

describe('DiscussionsSection', () => {
  it('renders loading state', () => {
    const { container } = render(<DiscussionsSection discussions={undefined} isLoading error={null} />);
    expect(screen.getByText('Discussions')).toBeDefined();
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders error banner on error', () => {
    render(<DiscussionsSection discussions={undefined} isLoading={false} error={new Error('fail')} />);
    expect(screen.getByText('Failed to load discussions')).toBeDefined();
  });

  it('renders empty state when no discussions', () => {
    render(<DiscussionsSection discussions={[]} isLoading={false} error={null} />);
    expect(screen.getByText('No discussions yet')).toBeDefined();
  });

  it('renders discussions when data is available', () => {
    const discussions = [
      { id: '1', sessionId: 's1', title: 'Topic A', body: 'Discussion text', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
    ];
    render(<DiscussionsSection discussions={discussions} isLoading={false} error={null} />);
    expect(screen.getByText('Topic A')).toBeDefined();
  });
});
