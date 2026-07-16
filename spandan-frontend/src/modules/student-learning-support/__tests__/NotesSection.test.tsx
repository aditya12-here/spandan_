import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NotesSection } from '../components/NotesSection';

describe('NotesSection', () => {
  it('renders loading state', () => {
    const { container } = render(<NotesSection notes={undefined} isLoading error={null} />);
    expect(screen.getByText('Teacher Notes')).toBeDefined();
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders error banner on error', () => {
    render(<NotesSection notes={undefined} isLoading={false} error={new Error('fail')} />);
    expect(screen.getByText('Failed to load teacher notes')).toBeDefined();
  });

  it('renders empty state when no notes', () => {
    render(<NotesSection notes={[]} isLoading={false} error={null} />);
    expect(screen.getByText('No teacher notes available')).toBeDefined();
  });

  it('renders notes when data is available', () => {
    const notes = [
      { id: '1', sessionId: 's1', title: 'Key Concepts', content: 'Important notes', createdAt: '2026-01-01', updatedAt: '2026-01-01' },
      { id: '2', sessionId: 's1', title: 'Formulas', content: 'E=mc^2', createdAt: '2026-01-02', updatedAt: '2026-01-02' },
    ];
    render(<NotesSection notes={notes} isLoading={false} error={null} />);
    expect(screen.getByText('Key Concepts')).toBeDefined();
    expect(screen.getByText('Formulas')).toBeDefined();
  });
});
