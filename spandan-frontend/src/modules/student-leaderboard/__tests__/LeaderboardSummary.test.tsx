import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LeaderboardSummary } from '../components/LeaderboardSummary';

describe('LeaderboardSummary', () => {
  it('renders summary cards with data', () => {
    render(
      <LeaderboardSummary
        rank={3}
        score={450}
        totalParticipants={25}
        isLoading={false}
        error={null}
      />,
    );

    expect(screen.getByText('#3')).toBeDefined();
    expect(screen.getByText('450')).toBeDefined();
    expect(screen.getByText('25')).toBeDefined();
    expect(screen.getByText('Your Rank')).toBeDefined();
    expect(screen.getByText('Your Score')).toBeDefined();
    expect(screen.getByText('Participants')).toBeDefined();
  });

  it('renders fallback dashes when data is null', () => {
    render(
      <LeaderboardSummary
        rank={null}
        score={null}
        totalParticipants={null}
        isLoading={false}
        error={null}
      />,
    );

    expect(screen.getAllByText('—').length).toBe(3);
  });

  it('renders error banner on error', () => {
    render(
      <LeaderboardSummary
        rank={null}
        score={null}
        totalParticipants={null}
        isLoading={false}
        error={new Error('API error')}
        onRetry={() => {}}
      />,
    );

    expect(screen.getByText('Failed to load leaderboard summary')).toBeDefined();
  });
});
