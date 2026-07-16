import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StreakSection } from '../components/StreakSection';

describe('StreakSection', () => {
  it('renders current and best streak', () => {
    render(
      <StreakSection
        currentStreak={5}
        bestStreak={10}
        streakHistory={null}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Current streak')).toBeInTheDocument();
    expect(screen.getByText('Best streak')).toBeInTheDocument();
  });

  it('shows dash when best streak is null', () => {
    render(
      <StreakSection
        currentStreak={0}
        bestStreak={null}
        streakHistory={null}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('shows streak history timeline when data available', () => {
    render(
      <StreakSection
        currentStreak={3}
        bestStreak={7}
        streakHistory={[
          { sessionId: 's1', date: '2026-01-01', streak: 5 },
          { sessionId: 's2', date: '2026-01-02', streak: 7 },
        ]}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText('Streak History')).toBeInTheDocument();
  });

  it('shows empty state for no streak history', () => {
    render(
      <StreakSection
        currentStreak={0}
        bestStreak={null}
        streakHistory={[]}
        isLoading={false}
        error={null}
      />,
    );
    expect(screen.getByText(/no streak history/i)).toBeInTheDocument();
  });

  it('shows error banner on error', () => {
    render(
      <StreakSection
        currentStreak={0}
        bestStreak={null}
        streakHistory={null}
        isLoading={false}
        error={new Error('Failed')}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText(/failed/i)).toBeInTheDocument();
  });
});
