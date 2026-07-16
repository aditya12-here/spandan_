import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResourceCard } from '../components/ResourceCard';
import type { ResourceDTO } from '../types';

const mockResource: ResourceDTO = {
  id: 'r1',
  sessionId: 'sess-1',
  title: 'Chapter 5 Worksheet',
  description: 'Practice problems for chapter 5',
  type: 'pdf',
  url: 'https://example.com/worksheet.pdf',
  publishStatus: 'draft',
  createdAt: '2026-01-15T10:00:00.000Z',
  updatedAt: '2026-01-15T10:00:00.000Z',
};

describe('ResourceCard', () => {
  it('renders resource title', () => {
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('Chapter 5 Worksheet')).toBeTruthy();
  });

  it('renders resource type badge', () => {
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('pdf')).toBeTruthy();
  });

  it('renders description', () => {
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('Practice problems for chapter 5')).toBeTruthy();
  });

  it('renders category name when provided', () => {
    render(<ResourceCard resource={mockResource} categoryName="Homework" onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('Homework')).toBeTruthy();
  });

  it('renders action buttons', () => {
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('Open')).toBeTruthy();
    expect(screen.getByText('Edit')).toBeTruthy();
    expect(screen.getByText('Delete')).toBeTruthy();
  });

  it('renders Publish button for draft', () => {
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('Publish')).toBeTruthy();
  });

  it('renders Unpublish button for published', () => {
    const published = { ...mockResource, publishStatus: 'published' as const };
    render(<ResourceCard resource={published} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    expect(screen.getByText('Unpublish')).toBeTruthy();
  });

  it('calls onEdit when Edit clicked', () => {
    const onEdit = vi.fn();
    render(<ResourceCard resource={mockResource} onEdit={onEdit} onDelete={vi.fn()} onTogglePublish={vi.fn()} />);
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledWith(mockResource);
  });

  it('calls onDelete when Delete clicked', () => {
    const onDelete = vi.fn();
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={onDelete} onTogglePublish={vi.fn()} />);
    fireEvent.click(screen.getByText('Delete'));
    expect(onDelete).toHaveBeenCalledWith(mockResource);
  });

  it('calls onTogglePublish when Publish clicked', () => {
    const onTogglePublish = vi.fn();
    render(<ResourceCard resource={mockResource} onEdit={vi.fn()} onDelete={vi.fn()} onTogglePublish={onTogglePublish} />);
    fireEvent.click(screen.getByText('Publish'));
    expect(onTogglePublish).toHaveBeenCalledWith(mockResource);
  });
});
