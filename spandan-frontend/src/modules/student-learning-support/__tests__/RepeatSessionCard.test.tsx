import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RepeatSessionCard } from '../components/RepeatSessionCard';

describe('RepeatSessionCard', () => {
  it('renders nothing when data is null', () => {
    const { container } = render(<RepeatSessionCard data={null} isLoading={false} error={null} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders loading state', () => {
    render(<RepeatSessionCard data={undefined} isLoading error={null} />);
    expect(screen.getByText('Repeat Session')).toBeDefined();
  });

  it('renders error state', () => {
    render(<RepeatSessionCard data={undefined} isLoading={false} error={new Error('fail')} />);
    expect(screen.getByText('Failed to load repeat session info')).toBeDefined();
  });

  it('renders repeat session details', () => {
    const data = {
      sessionId: 's1',
      originalDate: '2026-01-01',
      repeatDate: '2026-01-08',
      status: 'scheduled' as const,
      notes: 'Bring your textbook',
    };
    render(<RepeatSessionCard data={data} isLoading={false} error={null} />);
    expect(screen.getByText('Repeat Session')).toBeDefined();
    expect(screen.getByText('Scheduled')).toBeDefined();
  });
});
