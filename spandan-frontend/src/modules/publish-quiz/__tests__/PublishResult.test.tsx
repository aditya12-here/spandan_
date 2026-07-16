import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PublishResult } from '../components/PublishResult';

const mockResult = {
  sessionId: 's1',
  questionCount: 3,
  order: [1, 2, 3],
  status: 'PUBLISHED' as const,
};

describe('PublishResult', () => {
  it('renders pending state', () => {
    render(
      <PublishResult
        result={undefined}
        error={null}
        isPending={true}
        isSuccess={false}
        isError={false}
        onRetry={vi.fn()}
        sessionId="s1"
      />,
    );
    expect(screen.getByText('Publishing questions...')).toBeDefined();
  });

  it('renders success state', () => {
    render(
      <PublishResult
        result={mockResult}
        error={null}
        isPending={false}
        isSuccess={true}
        isError={false}
        onRetry={vi.fn()}
        sessionId="s1"
      />,
    );
    expect(screen.getByText('Published Successfully')).toBeDefined();
    expect(screen.getByText('3 questions published')).toBeDefined();
    expect(screen.getByText('PUBLISHED')).toBeDefined();
  });

  it('renders error state', () => {
    const onRetry = vi.fn();
    render(
      <PublishResult
        result={undefined}
        error={new Error('Server error')}
        isPending={false}
        isSuccess={false}
        isError={true}
        onRetry={onRetry}
        sessionId="s1"
      />,
    );
    expect(screen.getByText('Publication Failed')).toBeDefined();
    expect(screen.getByText('Server error')).toBeDefined();
    fireEvent.click(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('renders nothing when no state matches', () => {
    const { container } = render(
      <PublishResult
        result={undefined}
        error={null}
        isPending={false}
        isSuccess={false}
        isError={false}
        onRetry={vi.fn()}
        sessionId="s1"
      />,
    );
    expect(container.innerHTML).toBe('');
  });
});
