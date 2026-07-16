import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SessionStatusBadge } from '../components/SessionStatusBadge';

describe('SessionStatusBadge', () => {
  it('renders Draft badge', () => {
    render(<SessionStatusBadge status="draft" />);
    expect(screen.getByText('Draft')).toBeTruthy();
  });

  it('renders Scheduled badge', () => {
    render(<SessionStatusBadge status="scheduled" />);
    expect(screen.getByText('Scheduled')).toBeTruthy();
  });

  it('renders Live badge', () => {
    render(<SessionStatusBadge status="live" />);
    expect(screen.getByText('Live')).toBeTruthy();
  });

  it('renders Ended badge', () => {
    render(<SessionStatusBadge status="ended" />);
    expect(screen.getByText('Ended')).toBeTruthy();
  });
});
