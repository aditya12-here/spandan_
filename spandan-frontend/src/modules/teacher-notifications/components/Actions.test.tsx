import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActionsBar } from '../components/Actions';

describe('ActionsBar', () => {
  it('renders mark all read button', () => {
    render(<ActionsBar onDeleteAll={vi.fn()} hasNotifications />);
    expect(screen.getByText('Mark all read')).toBeInTheDocument();
  });

  it('renders delete all button', () => {
    render(<ActionsBar onDeleteAll={vi.fn()} hasNotifications />);
    expect(screen.getByLabelText('Delete all')).toBeInTheDocument();
  });

  it('disables buttons when no notifications', () => {
    render(<ActionsBar onDeleteAll={vi.fn()} hasNotifications={false} />);
    expect(screen.getByText('Mark all read')).toBeDisabled();
    expect(screen.getByLabelText('Delete all')).toBeDisabled();
  });

  it('calls onDeleteAll when delete button clicked', () => {
    const onDeleteAll = vi.fn();
    render(<ActionsBar onDeleteAll={onDeleteAll} hasNotifications />);
    fireEvent.click(screen.getByLabelText('Delete all'));
    expect(onDeleteAll).toHaveBeenCalledOnce();
  });
});