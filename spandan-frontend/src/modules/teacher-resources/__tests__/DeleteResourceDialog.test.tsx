import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DeleteResourceDialog } from '../components/DeleteResourceDialog';
import type { ResourceDTO } from '../types';

const mockResource: ResourceDTO = {
  id: 'r1',
  sessionId: 'sess-1',
  title: 'Chapter 5 Worksheet',
  description: 'Practice problems',
  type: 'pdf',
  url: 'https://example.com/worksheet.pdf',
  publishStatus: 'draft',
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
};

describe('DeleteResourceDialog', () => {
  it('renders nothing when resource is null', () => {
    const { container } = render(
      <DeleteResourceDialog open={true} onOpenChange={vi.fn()} resource={null} onConfirm={vi.fn()} />,
    );
    expect(container.innerHTML).toBe('');
  });

  it('renders dialog with resource title in description', () => {
    render(
      <DeleteResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onConfirm={vi.fn()} />,
    );
    expect(screen.getByText('Delete Resource')).toBeTruthy();
    expect(screen.getByText(/Chapter 5 Worksheet/)).toBeTruthy();
  });

  it('calls onConfirm when Delete clicked', () => {
    const onConfirm = vi.fn();
    render(
      <DeleteResourceDialog open={true} onOpenChange={vi.fn()} resource={mockResource} onConfirm={onConfirm} />,
    );
    fireEvent.click(screen.getByText('Delete'));
    expect(onConfirm).toHaveBeenCalledWith(mockResource);
  });
});
