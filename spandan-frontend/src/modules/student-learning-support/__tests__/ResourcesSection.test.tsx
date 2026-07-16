import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ResourcesSection } from '../components/ResourcesSection';

describe('ResourcesSection', () => {
  it('renders loading state', () => {
    const { container } = render(<ResourcesSection resources={undefined} isLoading error={null} />);
    expect(screen.getByText('Resources')).toBeDefined();
    expect(container.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders error banner on error', () => {
    render(<ResourcesSection resources={undefined} isLoading={false} error={new Error('fail')} />);
    expect(screen.getByText('Failed to load resources')).toBeDefined();
  });

  it('renders empty state when no resources', () => {
    render(<ResourcesSection resources={[]} isLoading={false} error={null} />);
    expect(screen.getByText('No resources shared')).toBeDefined();
  });

  it('renders resources when data is available', () => {
    const resources = [
      { id: '1', sessionId: 's1', title: 'Chapter 1 Notes', description: 'PDF summary', type: 'pdf' as const, url: 'https://example.com/doc.pdf', sizeBytes: 102400, createdAt: '2026-01-01' },
    ];
    render(<ResourcesSection resources={resources} isLoading={false} error={null} />);
    expect(screen.getByText('Chapter 1 Notes')).toBeDefined();
    const link = screen.getByText('Open');
    expect(link.closest('a')?.getAttribute('href')).toBe('https://example.com/doc.pdf');
    expect(link.closest('a')?.getAttribute('target')).toBe('_blank');
    expect(link.closest('a')?.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
