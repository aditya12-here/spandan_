import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterBar } from '../components/FilterBar';
import type { HistoryFilters } from '../types';

const defaultFilters: HistoryFilters = {
  tab: 'all',
  search: '',
  dateFrom: undefined,
  dateTo: undefined,
  sessionId: undefined,
};

describe('FilterBar', () => {
  it('renders search input with placeholder', () => {
    render(<FilterBar filters={defaultFilters} onSearchChange={vi.fn()} />);
    expect(screen.getByPlaceholderText('Search history...')).toBeInTheDocument();
  });

  it('renders search input with current value', () => {
    const filters = { ...defaultFilters, search: 'math' };
    render(<FilterBar filters={filters} onSearchChange={vi.fn()} />);
    expect(screen.getByDisplayValue('math')).toBeInTheDocument();
  });

  it('calls onSearchChange when typing', async () => {
    const onSearchChange = vi.fn();
    render(<FilterBar filters={defaultFilters} onSearchChange={onSearchChange} />);

    const input = screen.getByPlaceholderText('Search history...');
    await userEvent.type(input, 'a');

    expect(onSearchChange).toHaveBeenCalled();
  });

  it('has accessible label', () => {
    render(<FilterBar filters={defaultFilters} onSearchChange={vi.fn()} />);
    expect(screen.getByLabelText('Search history')).toBeInTheDocument();
  });
});
