import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ComparisonSection } from '../components/ComparisonSection';

const mockData = {
  studentAccuracy: 85,
  classAccuracy: 72,
  diffAccuracy: 13,
  studentParticipation: 78,
  classParticipation: 65,
  diffParticipation: 13,
  studentResponseTime: 1800,
  classResponseTime: 2200,
  diffResponseTime: -400,
  percentileRank: 15,
};

describe('ComparisonSection', () => {
  it('renders comparison rows', () => {
    render(
      <ComparisonSection data={mockData} isLoading={false} error={null} />,
    );
    expect(screen.getByText('Accuracy')).toBeInTheDocument();
    expect(screen.getByText('Participation')).toBeInTheDocument();
    expect(screen.getByText('Response Time')).toBeInTheDocument();
  });

  it('shows percentile rank', () => {
    render(
      <ComparisonSection data={mockData} isLoading={false} error={null} />,
    );
    expect(screen.getByText('Top 85%')).toBeInTheDocument();
  });

  it('shows empty state when data is null', () => {
    render(
      <ComparisonSection data={null} isLoading={false} error={null} />,
    );
    expect(screen.getByText(/no comparison data/i)).toBeInTheDocument();
  });

  it('shows error banner on error', () => {
    render(
      <ComparisonSection
        data={null}
        isLoading={false}
        error={new Error('Failed')}
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText(/failed/i)).toBeInTheDocument();
  });
});
