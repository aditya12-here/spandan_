import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StudentLeaderboard } from '../StudentLeaderboard';

vi.mock('@/core/state/stores/authStore', () => ({
  useAuthStore: (selector: (s: { user: { userId: string } }) => unknown) =>
    selector({ user: { userId: 'student-1' } }),
}));

vi.mock('../api/queries', () => ({
  useLeaderboard: vi.fn(),
}));

import { useLeaderboard } from '../api/queries';

describe('StudentLeaderboard', () => {
  it('renders title and description', () => {
    vi.mocked(useLeaderboard).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLeaderboard>);

    render(<StudentLeaderboard />);
    expect(screen.getByText('Leaderboard')).toBeDefined();
    expect(screen.getByText('See how you rank against your peers')).toBeDefined();
  });

  it('renders leaderboard entries when data is available', () => {
    vi.mocked(useLeaderboard).mockReturnValue({
      data: {
        items: [
          { rank: 1, studentId: 'student-1', displayName: 'Alice', score: 95, correctCount: 19 },
          { rank: 2, studentId: 'student-2', displayName: 'Bob', score: 82, correctCount: 16 },
          { rank: 3, studentId: 'student-3', displayName: 'Charlie', score: 78, correctCount: 15 },
        ],
        total: 25,
        cursor: null,
        hasMore: false,
      },
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLeaderboard>);

    render(<StudentLeaderboard />);
    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('Bob')).toBeDefined();
    expect(screen.getByText('Charlie')).toBeDefined();
  });

  it('renders error banner on error', () => {
    vi.mocked(useLeaderboard).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to fetch'),
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLeaderboard>);

    render(<StudentLeaderboard />);
    expect(screen.getByText('Failed to load leaderboard')).toBeDefined();
  });
});
