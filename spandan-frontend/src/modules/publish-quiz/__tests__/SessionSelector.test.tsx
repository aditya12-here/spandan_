import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SessionSelector } from '../components/SessionSelector';
import type { SessionDTO } from '@/modules/teacher/api/sessionsService';

const mockSessions: SessionDTO[] = [
  { id: 's1', title: 'Math Quiz', courseId: 'c1', teacherId: 't1', startsAt: '2026-07-17T09:00:00Z', endsAt: null, status: 'live', questionCount: 5 },
  { id: 's2', title: 'Science Test', courseId: 'c1', teacherId: 't1', startsAt: '2026-07-18T10:00:00Z', endsAt: null, status: 'scheduled', questionCount: 0 },
];

const defaultProps = {
  sessions: mockSessions,
  isLoading: false,
  isError: false,
  error: null,
  refetch: vi.fn(),
  selectedId: null,
  onSelect: vi.fn(),
};

describe('SessionSelector', () => {
  it('renders loading state', () => {
    render(<SessionSelector {...defaultProps} isLoading={true} sessions={[]} />);
    expect(screen.getByText('Loading sessions...')).toBeDefined();
  });

  it('renders error state', () => {
    render(
      <SessionSelector
        {...defaultProps}
        isError={true}
        error={new Error('Failed')}
        sessions={[]}
      />,
    );
    expect(screen.getByText('Failed to load sessions')).toBeDefined();
  });

  it('renders empty state', () => {
    render(<SessionSelector {...defaultProps} sessions={[]} />);
    expect(screen.getByText('No active sessions')).toBeDefined();
  });

  it('renders session list', () => {
    render(<SessionSelector {...defaultProps} />);
    expect(screen.getByText('Math Quiz')).toBeDefined();
    expect(screen.getByText('Science Test')).toBeDefined();
  });

  it('shows live status with green color', () => {
    render(<SessionSelector {...defaultProps} />);
    const liveLabel = screen.getByText('live');
    expect(liveLabel.className).toContain('text-green-600');
  });

  it('calls onSelect when clicking a session', () => {
    const onSelect = vi.fn();
    render(<SessionSelector {...defaultProps} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Math Quiz'));
    expect(onSelect).toHaveBeenCalledWith('s1');
  });

  it('shows selected state', () => {
    render(<SessionSelector {...defaultProps} selectedId="s1" />);
    const radio = screen.getByRole('radio', { checked: true });
    expect(radio).toBeDefined();
  });
});
