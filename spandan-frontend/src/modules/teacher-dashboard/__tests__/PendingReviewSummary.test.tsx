import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PendingReviewSummary } from '../components/PendingReviewSummary';

describe('PendingReviewSummary', () => {
  it('renders the card title and description', () => {
    render(<PendingReviewSummary />);
    expect(screen.getByText('Pending Review')).toBeInTheDocument();
    expect(screen.getByText('Questions awaiting approval')).toBeInTheDocument();
  });

  it('renders the coming soon placeholder', () => {
    render(<PendingReviewSummary />);
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.getByText('Pending review summary will appear here when available')).toBeInTheDocument();
  });
});
