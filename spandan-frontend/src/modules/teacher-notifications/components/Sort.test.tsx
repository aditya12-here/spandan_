import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SortSelect } from '../components/Sort';

describe('SortSelect', () => {
  it('renders sort options', () => {
    render(<SortSelect value="newest" onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('newest')).toBeInTheDocument();
    expect(screen.getByText('Newest First')).toBeInTheDocument();
    expect(screen.getByText('Oldest First')).toBeInTheDocument();
    expect(screen.getByText('Priority')).toBeInTheDocument();
  });

  it('calls onChange when selection changes', () => {
    const onChange = vi.fn();
    render(<SortSelect value="newest" onChange={onChange} />);
    fireEvent.change(screen.getByDisplayValue('newest'), { target: { value: 'priority' } });
    expect(onChange).toHaveBeenCalledWith('priority');
  });
});