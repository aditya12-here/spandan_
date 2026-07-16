import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EditResourceDialog } from '../components/EditResourceDialog';
import type { ResourceDTO } from '../types';

const mockResource: ResourceDTO = {
  id: 'r1',
  sessionId: 'sess-1',
  title: 'Original Title',
  description: 'Original description',
  type: 'pdf',
  url: 'https://example.com/original.pdf',
  publishStatus: 'draft',
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
};

describe('EditResourceDialog', () => {
  it('renders dialog when open with resource', () => {
    render(<EditResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onSubmit={vi.fn()} />);
    expect(screen.getByText('Edit Resource')).toBeTruthy();
  });

  it('pre-populates fields with resource data', () => {
    render(<EditResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onSubmit={vi.fn()} />);
    const titleInput = screen.getByLabelText(/Title/) as HTMLInputElement;
    expect(titleInput.value).toBe('Original Title');
  });

  it('shows validation error when title is empty', () => {
    render(<EditResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onSubmit={vi.fn()} />);
    const titleInput = screen.getByLabelText(/Title/);
    fireEvent.change(titleInput, { target: { value: '' } });
    const form = document.getElementById('edit-resource-form');
    fireEvent.submit(form!);
    expect(screen.getByText('Title is required')).toBeTruthy();
  });

  it('calls onSubmit with updated data', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EditResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onSubmit={onSubmit} />);
    const titleInput = screen.getByLabelText(/Title/);
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });
    const form = document.getElementById('edit-resource-form');
    await fireEvent.submit(form!);
    expect(onSubmit).toHaveBeenCalledWith('r1', expect.objectContaining({ title: 'Updated Title' }));
  });

  it('shows categories dropdown when categories provided', () => {
    const categories = [{ id: 'c1', name: 'Homework' }];
    render(<EditResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onSubmit={vi.fn()} categories={categories} />);
    expect(screen.getByText('Category')).toBeTruthy();
  });

  it('shows error on submit failure', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('fail'));
    render(<EditResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onSubmit={onSubmit} />);
    const form = document.getElementById('edit-resource-form');
    await fireEvent.submit(form!);
    expect(await screen.findByText('Failed to update resource. Please try again.')).toBeTruthy();
  });
});
