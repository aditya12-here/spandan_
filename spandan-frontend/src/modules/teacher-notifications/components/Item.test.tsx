import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NotificationItem } from '../components/Item';

const mockNotification = {
  id: '1',
  kind: 'info' as const,
  title: 'Test Notification',
  body: 'This is a test notification body',
  read: false,
  createdAt: '2026-07-14T10:00:00Z',
  category: 'live-session' as const,
  priority: 'high' as const,
};

describe('NotificationItem', () => {
  it('renders notification title', () => {
    render(<NotificationItem notification={mockNotification} onDelete={vi.fn()} onClick={vi.fn()} />);
    expect(screen.getByText('Test Notification')).toBeInTheDocument();
  });

  it('renders notification body', () => {
    render(<NotificationItem notification={mockNotification} onDelete={vi.fn()} onClick={vi.fn()} />);
    expect(screen.getByText('This is a test notification body')).toBeInTheDocument();
  });

  it('shows unread indicator when not read', () => {
    render(<NotificationItem notification={mockNotification} onDelete={vi.fn()} onClick={vi.fn()} />);
    const unreadDot = screen.getByLabelText('Unread');
    expect(unreadDot).toBeInTheDocument();
  });

  it('hides unread indicator when read', () => {
    const readNotification = { ...mockNotification, read: true };
    render(<NotificationItem notification={readNotification} onDelete={vi.fn()} onClick={vi.fn()} />);
    expect(screen.queryByLabelText('Unread')).not.toBeInTheDocument();
  });

  it('shows category label', () => {
    render(<NotificationItem notification={mockNotification} onDelete={vi.fn()} onClick={vi.fn()} />);
    expect(screen.getByText('Live Session')).toBeInTheDocument();
  });

  it('calls onDelete when delete button clicked', () => {
    const onDelete = vi.fn();
    render(<NotificationItem notification={mockNotification} onDelete={onDelete} onClick={vi.fn()} />);
    screen.getByLabelText('Delete').click();
    expect(onDelete).toHaveBeenCalledWith('1');
  });

  it('calls onClick when item clicked', () => {
    const onClick = vi.fn();
    render(<NotificationItem notification={mockNotification} onDelete={vi.fn()} onClick={onClick} />);
    screen.getByText('Test Notification').click();
    expect(onClick).toHaveBeenCalledWith(mockNotification);
  });

  it('disables delete button when isDeleting', () => {
    render(<NotificationItem notification={mockNotification} onDelete={vi.fn()} onClick={vi.fn()} isDeleting />);
    expect(screen.getByLabelText('Delete')).toBeDisabled();
  });
});