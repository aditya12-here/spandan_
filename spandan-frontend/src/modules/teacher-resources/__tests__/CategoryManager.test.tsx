import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CategoryManager } from '../components/CategoryManager';
import type { ResourceCategoryDTO } from '../types';

const mockCategories: ResourceCategoryDTO[] = [
  { id: 'c1', name: 'Homework', color: '#ff0000', resourceCount: 3, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'c2', name: 'Exam Prep', color: '#00ff00', resourceCount: 5, createdAt: '2026-01-01T00:00:00.000Z' },
];

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('CategoryManager', () => {
  it('renders modal title', () => {
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={mockCategories} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('Manage Categories')).toBeTruthy();
  });

  it('renders category names', () => {
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={mockCategories} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('Homework')).toBeTruthy();
    expect(screen.getByText('Exam Prep')).toBeTruthy();
  });

  it('renders resource counts', () => {
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={mockCategories} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('3 resources')).toBeTruthy();
    expect(screen.getByText('5 resources')).toBeTruthy();
  });

  it('shows empty state when no categories', () => {
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={[]} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('No categories yet.')).toBeTruthy();
  });

  it('renders Add Category section', () => {
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={mockCategories} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    expect(screen.getByText('Add Category')).toBeTruthy();
  });

  it('renders edit and delete buttons per category', () => {
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={mockCategories} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    expect(screen.getByLabelText('Edit Homework')).toBeTruthy();
    expect(screen.getByLabelText('Delete Homework')).toBeTruthy();
  });

  it('calls onCreate when Add clicked', () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={[]} onCreate={onCreate} onUpdate={vi.fn()} onDelete={vi.fn()} />,
    );
    const nameInput = screen.getByLabelText('Name');
    fireEvent.change(nameInput, { target: { value: 'New Category' } });
    fireEvent.click(screen.getByText('Add'));
    expect(onCreate).toHaveBeenCalledWith({ name: 'New Category', color: undefined });
  });

  it('calls onDelete when delete button clicked', () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    renderWithProviders(
      <CategoryManager open={true} onOpenChange={vi.fn()} categories={mockCategories} onCreate={vi.fn()} onUpdate={vi.fn()} onDelete={onDelete} />,
    );
    fireEvent.click(screen.getByLabelText('Delete Homework'));
    expect(onDelete).toHaveBeenCalledWith('c1');
  });
});
