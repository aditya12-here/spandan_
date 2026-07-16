import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TimelineSkeleton } from '../components/TimelineSkeleton';

describe('TimelineSkeleton', () => {
  it('renders skeleton items with aria-busy', () => {
    const { container } = render(<TimelineSkeleton />);
    const busyElements = container.querySelectorAll('[aria-busy="true"]');
    expect(busyElements.length).toBeGreaterThanOrEqual(5);
  });

  it('renders five skeleton placeholders', () => {
    const { container } = render(<TimelineSkeleton />);
    const skeletons = container.querySelectorAll('[aria-busy="true"]');
    expect(skeletons.length).toBe(5);
  });
});
