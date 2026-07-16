import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CountdownTimer } from '../components/CountdownTimer';

describe('CountdownTimer', () => {
  it('shows remaining seconds', () => {
    render(<CountdownTimer remaining={30} total={60} isExpired={false} />);
    expect(screen.getByText('30s remaining')).toBeInTheDocument();
  });

  it('shows expired message', () => {
    render(<CountdownTimer remaining={0} total={10} isExpired={true} />);
    expect(screen.getByText('Time expired')).toBeInTheDocument();
  });
});
