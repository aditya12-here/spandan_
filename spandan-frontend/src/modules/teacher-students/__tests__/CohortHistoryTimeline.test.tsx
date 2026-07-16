import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { CohortHistoryTimeline } from '../components/CohortHistoryTimeline';
import type { CohortEntryDTO } from '../api/types';

afterEach(cleanup);

vi.mock('@/core/utils/date', () => ({
  parseIsoDate: () => new Date('2026-01-15'),
  formatDate: () => 'Jan 15, 2026',
}));

describe('CohortHistoryTimeline', () => {
  it('shows loading state', () => {
    const { container } = render(
      <CohortHistoryTimeline data={undefined} isLoading={true} isError={false} />,
    );
    const skeletons = container.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(1);
  });

  it('shows error state', () => {
    render(
      <CohortHistoryTimeline data={undefined} isLoading={false} isError={true} />,
    );
    expect(screen.getByText('Failed to load cohort history.')).toBeTruthy();
  });

  it('shows empty state when no entries', () => {
    render(
      <CohortHistoryTimeline data={[]} isLoading={false} isError={false} />,
    );
    expect(screen.getByText('No cohort changes recorded.')).toBeTruthy();
  });

  it('renders timeline entries', () => {
    const data: CohortEntryDTO[] = [
      { action: 'joined', date: '2026-01-15T00:00:00Z' },
      { action: 'removed', date: '2026-02-01T00:00:00Z', reason: 'Transferred' },
    ];
    render(
      <CohortHistoryTimeline data={data} isLoading={false} isError={false} />,
    );
    expect(screen.getByText('Joined')).toBeTruthy();
    expect(screen.getByText('Removed — Transferred')).toBeTruthy();
    expect(screen.getAllByText('Jan 15, 2026').length).toBeGreaterThanOrEqual(1);
  });
});
