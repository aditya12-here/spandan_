import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchFilterBar, type FilterState } from '../components/SearchFilterBar';

afterEach(cleanup);

function noop() {}

const baseFilters: FilterState = {
  search: '',
  accuracyCategory: 'all',
  participationCategory: 'all',
};

describe('SearchFilterBar', () => {
  it('renders search input and filter dropdowns', () => {
    render(
      <SearchFilterBar
        filters={baseFilters}
        onSearchChange={noop}
        onAccuracyFilterChange={noop}
        onParticipationFilterChange={noop}
      />,
    );
    expect(screen.getByPlaceholderText('Search students by name...')).toBeTruthy();
    expect(screen.getByLabelText('Filter by accuracy category')).toBeTruthy();
    expect(screen.getByLabelText('Filter by participation category')).toBeTruthy();
  });

  it('calls onSearchChange when user types', async () => {
    const onSearchChange = vi.fn();
    render(
      <SearchFilterBar
        filters={baseFilters}
        onSearchChange={onSearchChange}
        onAccuracyFilterChange={noop}
        onParticipationFilterChange={noop}
      />,
    );
    const input = screen.getByPlaceholderText('Search students by name...');
    await userEvent.type(input, 'ada');
    expect(onSearchChange).toHaveBeenCalledTimes(3);
    expect(onSearchChange).toHaveBeenLastCalledWith('a');
  });

  it('calls onAccuracyFilterChange on select change', async () => {
    const onAccuracyFilterChange = vi.fn();
    render(
      <SearchFilterBar
        filters={baseFilters}
        onSearchChange={noop}
        onAccuracyFilterChange={onAccuracyFilterChange}
        onParticipationFilterChange={noop}
      />,
    );
    const select = screen.getByLabelText('Filter by accuracy category');
    await userEvent.selectOptions(select, 'high');
    expect(onAccuracyFilterChange).toHaveBeenCalledWith('high');
  });

  it('calls onParticipationFilterChange on select change', async () => {
    const onParticipationFilterChange = vi.fn();
    render(
      <SearchFilterBar
        filters={baseFilters}
        onSearchChange={noop}
        onAccuracyFilterChange={noop}
        onParticipationFilterChange={onParticipationFilterChange}
      />,
    );
    const select = screen.getByLabelText('Filter by participation category');
    await userEvent.selectOptions(select, 'low');
    expect(onParticipationFilterChange).toHaveBeenCalledWith('low');
  });

  it('displays current filter values', () => {
    const filters: FilterState = {
      search: 'aditya',
      accuracyCategory: 'medium',
      participationCategory: 'high',
    };
    render(
      <SearchFilterBar
        filters={filters}
        onSearchChange={noop}
        onAccuracyFilterChange={noop}
        onParticipationFilterChange={noop}
      />,
    );
    const input = screen.getByPlaceholderText('Search students by name...') as HTMLInputElement;
    expect(input.value).toBe('aditya');
    const accSelect = screen.getByLabelText('Filter by accuracy category') as HTMLSelectElement;
    expect(accSelect.value).toBe('medium');
    const partSelect = screen.getByLabelText('Filter by participation category') as HTMLSelectElement;
    expect(partSelect.value).toBe('high');
  });
});
