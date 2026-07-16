import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NotificationSkeleton } from '../components/Skeleton';

describe('NotificationSkeleton', () => {
  it('renders skeleton elements', () => {
    render(<NotificationSkeleton />);
    const busyContainers = screen.getAllByRole('status');
    expect(busyContainers.length).toBeGreaterThanOrEqual(3);
  });

  it('has aria-busy attribute', () => {
    render(<NotificationSkeleton />);
    expect(screen.getByRole('status').parentElement).toHaveAttribute('aria-busy', 'true');
  });
});