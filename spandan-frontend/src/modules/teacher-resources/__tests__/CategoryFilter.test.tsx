import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CategoryFilter } from '../components/CategoryFilter';

const mockCategories = [
  { id: 'c1', name: 'Homework', color: '#ff0000' },
  { id: 'c2', name: 'Exam Prep', color: '#00ff00' },
];

describe('CategoryFilter', () => {
  it('renders All button', () => {
    render(<CategoryFilter categories={mockCategories} selectedCategoryId={undefined} onSelect={vi.fn()} />);
    expect(screen.getByText('All')).toBeTruthy();
  });

  it('renders category names', () => {
    render(<CategoryFilter categories={mockCategories} selectedCategoryId={undefined} onSelect={vi.fn()} />);
    expect(screen.getByText('Homework')).toBeTruthy();
    expect(screen.getByText('Exam Prep')).toBeTruthy();
  });

  it('marks All as pressed when no category selected', () => {
    render(<CategoryFilter categories={mockCategories} selectedCategoryId={undefined} onSelect={vi.fn()} />);
    expect(screen.getByText('All')).toHaveAttribute('aria-pressed', 'true');
  });

  it('marks category as pressed when selected', () => {
    render(<CategoryFilter categories={mockCategories} selectedCategoryId="c1" onSelect={vi.fn()} />);
    expect(screen.getByText('Homework')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('All')).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls onSelect with categoryId when category clicked', () => {
    const onSelect = vi.fn();
    render(<CategoryFilter categories={mockCategories} selectedCategoryId={undefined} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Homework'));
    expect(onSelect).toHaveBeenCalledWith('c1');
  });

  it('calls onSelect with undefined when All clicked', () => {
    const onSelect = vi.fn();
    render(<CategoryFilter categories={mockCategories} selectedCategoryId="c1" onSelect={onSelect} />);
    fireEvent.click(screen.getByText('All'));
    expect(onSelect).toHaveBeenCalledWith(undefined);
  });
});
