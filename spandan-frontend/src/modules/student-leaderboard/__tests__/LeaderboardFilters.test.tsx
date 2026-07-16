import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LeaderboardFilters } from '../components/LeaderboardFilters';

describe('LeaderboardFilters', () => {
  it('renders filter controls', () => {
    const onChange = vi.fn();
    render(
      <LeaderboardFilters params={{}} onParamsChange={onChange} />,
    );

    expect(screen.getByLabelText('Filter by course')).toBeDefined();
    expect(screen.getByText('All Courses')).toBeDefined();
  });

  it('calls onParamsChange when filter changes', () => {
    const onChange = vi.fn();
    render(
      <LeaderboardFilters params={{}} onParamsChange={onChange} />,
    );

    fireEvent.change(screen.getByLabelText('Filter by course'), {
      target: { value: 'current' },
    });

    expect(onChange).toHaveBeenCalledWith({ courseId: 'current' });
  });

  it('renders with preselected courseId', () => {
    const onChange = vi.fn();
    render(
      <LeaderboardFilters params={{ courseId: 'current' }} onParamsChange={onChange} />,
    );

    const select = screen.getByLabelText('Filter by course') as HTMLSelectElement;
    expect(select.value).toBe('current');
  });
});
