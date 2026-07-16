import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CreateResourceDialog } from '../components/CreateResourceDialog';

describe('CreateResourceDialog', () => {
  it('renders dialog when open', () => {
    render(<CreateResourceDialog open={true} onOpenChange={vi.fn()} onSubmit={vi.fn()} />);
    expect(screen.getByText('Add Resource')).toBeTruthy();
  });

  it('renders form fields', () => {
    render(<CreateResourceDialog open={true} onOpenChange={vi.fn()} onSubmit={vi.fn()} />);
    expect(screen.getByLabelText('Title *')).toBeTruthy();
    expect(screen.getByLabelText('Type *')).toBeTruthy();
    expect(screen.getByLabelText('URL *')).toBeTruthy();
  });

  it('shows validation error when submitting with empty title', () => {
    render(<CreateResourceDialog open={true} onOpenChange={vi.fn()} onSubmit={vi.fn()} />);
    const form = document.getElementById('create-resource-form');
    fireEvent.submit(form!);
    expect(screen.getByText('Title is required')).toBeTruthy();
  });

  it('calls onSubmit with form data', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<CreateResourceDialog open={true} onOpenChange={vi.fn()} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText('Title *'), { target: { value: 'New Resource' } });
    fireEvent.change(screen.getByLabelText('URL *'), { target: { value: 'https://example.com' } });
    const form = document.getElementById('create-resource-form');
    fireEvent.submit(form!);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'New Resource', url: 'https://example.com' }),
    );
  });

  it('shows categories dropdown when categories provided', () => {
    const categories = [{ id: 'c1', name: 'Homework' }];
    render(<CreateResourceDialog open={true} onOpenChange={vi.fn()} onSubmit={vi.fn()} categories={categories} />);
    expect(screen.getByLabelText('Category')).toBeTruthy();
  });

  it('shows error message on submit failure', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('fail'));
    render(<CreateResourceDialog open={true} onOpenChange={vi.fn()} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText('Title *'), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText('URL *'), { target: { value: 'https://example.com' } });
    const form = document.getElementById('create-resource-form');
    await fireEvent.submit(form!);
    expect(await screen.findByText('Failed to create resource. Please try again.')).toBeTruthy();
  });
});
