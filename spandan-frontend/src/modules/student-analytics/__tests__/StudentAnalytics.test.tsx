import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StudentAnalytics } from '../StudentAnalytics';

vi.mock('@/modules/student/hooks/useStudentSession', () => ({
  useStudentSession: () => ({
    userId: 'student-1',
    fullName: 'Alice',
    role: 'STUDENT',
  }),
}));

vi.mock('../api/queries', () => ({
  useAnalyticsDetail: () => ({
    data: undefined,
    isLoading: true,
    error: null,
    refetch: vi.fn(),
  }),
  useAnalyticsTrends: () => ({
    data: undefined,
    isLoading: true,
    error: null,
    refetch: vi.fn(),
  }),
}));

vi.mock('../hooks/useComparisonData', () => ({
  useComparisonData: () => null,
}));

describe('StudentAnalytics page', () => {
  it('renders summary header', () => {
    render(<StudentAnalytics />);
    expect(screen.getByText('My Analytics')).toBeInTheDocument();
  });

  it('renders period selector tabs', () => {
    render(<StudentAnalytics />);
    expect(screen.getByText('7 days')).toBeInTheDocument();
    expect(screen.getByText('30 days')).toBeInTheDocument();
    expect(screen.getByText('90 days')).toBeInTheDocument();
    expect(screen.getByText('All time')).toBeInTheDocument();
  });
});
