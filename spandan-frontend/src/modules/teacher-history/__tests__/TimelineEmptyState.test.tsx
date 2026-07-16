import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TimelineEmptyState } from '../components/TimelineEmptyState';

describe('TimelineEmptyState', () => {
  it('renders the empty state title', () => {
    render(<TimelineEmptyState />);
    expect(screen.getByText('No History Yet')).toBeInTheDocument();
  });

  it('renders the empty state description', () => {
    render(<TimelineEmptyState />);
    expect(
      screen.getByText(/History from your sessions, interventions, resources, and notifications will appear here/),
    ).toBeInTheDocument();
  });
});
