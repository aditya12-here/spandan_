import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { StudentSummaryCards } from '../components/StudentSummaryCards';
import type { StudentSummaryDTO } from '../api/types';

afterEach(cleanup);

describe('StudentSummaryCards', () => {
  it('shows loading state', () => {
    const { container } = render(
      <StudentSummaryCards data={undefined} isLoading={true} isError={false} />,
    );
    const skeletons = container.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(1);
  });

  it('shows error state', () => {
    render(
      <StudentSummaryCards data={undefined} isLoading={false} isError={true} />,
    );
    expect(screen.getByText('Failed to load student summary.')).toBeTruthy();
  });

  it('shows empty state when no data', () => {
    render(
      <StudentSummaryCards data={undefined} isLoading={false} isError={false} />,
    );
    expect(screen.getByText('Analytics summary not available.')).toBeTruthy();
  });

  it('renders metric cards with data', () => {
    const data: StudentSummaryDTO = {
      accuracy: 85,
      participation: 72,
      sessionsCompleted: 12,
      questionsAnswered: 60,
      correctAnswers: 51,
      trend: 'improving',
    };
    render(
      <StudentSummaryCards data={data} isLoading={false} isError={false} />,
    );
    expect(screen.getByText('Accuracy')).toBeTruthy();
    expect(screen.getByText('Participation')).toBeTruthy();
    expect(screen.getByText('Sessions Completed')).toBeTruthy();
  });
});
