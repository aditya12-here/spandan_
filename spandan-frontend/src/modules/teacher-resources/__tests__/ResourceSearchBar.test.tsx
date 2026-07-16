import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResourceSearchBar } from '../components/ResourceSearchBar';

describe('ResourceSearchBar', () => {
  it('renders search input with placeholder', () => {
    render(<ResourceSearchBar value="" onChange={vi.fn()} />);
    expect(screen.getByPlaceholderText('Search resources by title...')).toBeTruthy();
  });

  it('renders with aria-label', () => {
    render(<ResourceSearchBar value="" onChange={vi.fn()} />);
    expect(screen.getByLabelText('Search resources')).toBeTruthy();
  });

  it('displays the current value', () => {
    render(<ResourceSearchBar value="test query" onChange={vi.fn()} />);
    const input = screen.getByLabelText('Search resources') as HTMLInputElement;
    expect(input.value).toBe('test query');
  });

  it('calls onChange when input changes', () => {
    const onChange = vi.fn();
    render(<ResourceSearchBar value="" onChange={onChange} />);
    const input = screen.getByLabelText('Search resources');
    fireEvent.change(input, { target: { value: 'new search' } });
    expect(onChange).toHaveBeenCalledWith('new search');
  });
});
