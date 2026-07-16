import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NotificationDetail } from '../components/Detail';
import type { TeacherNotificationDTO } from '../types';

const mockNotification: TeacherNotificationDTO = {
  id: 'notif-1',
  kind: 'info',
  title: 'Live Session Started',
  body: 'Your live session has started',
  read: false,
  createdAt: '2026-07-14T10:00:00Z',
  category: 'live-session',
  priority: 'high',
  actions: [{ label: 'Join Session', path: '/teacher/live-monitoring/123' }],
  sourceType: 'session',
  sourceId: '123',
};

describe('NotificationDetail', () => {
  it('renders notification title and category', () => {
    render(<NotificationDetail notification={mockNotification} onBack={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Live Session Started')).toBeInTheDocument();
    expect(screen.getByText('Live Session')).toBeInTheDocument();
  });

  it('renders notification body', () => {
    render(<NotificationDetail notification={mockNotification} onBack={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Your live session has started')).toBeInTheDocument();
  });

  it('renders formatted date', () => {
    render(<NotificationDetail notification={mockNotification} onBack={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText(/Jul 14, 2026/)).toBeInTheDocument();
  });

  it('shows back button', () => {
    const onBack = vi.fn();
    render(<NotificationDetail notification={mockNotification} onBack={onBack} onDelete={vi.fn()} />);
    fireEvent.click(screen.getByText('Back'));
    expect(onBack).toHaveBeenCalled();
  });

  it('shows delete button', () => {
    const onDelete = vi.fn();
    render(<NotificationDetail notification={mockNotification} onBack={vi.fn()} onDelete={onDelete} />);
    fireEvent.click(screen.getByText('Delete'));
    expect(onDelete).toHaveBeenCalledWith('notif-1');
  });

  it('disables delete button when isDeleting is true', () => {
    const onDelete = vi.fn();
    render(<NotificationDetail notification={mockNotification} onBack={vi.fn()} onDelete={onDelete} isDeleting={true} />);
    expect(screen.getByText('Delete')).toBeDisabled();
    fireEvent.click(screen.getByText('Delete'));
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('renders action buttons when actions exist', () => {
    render(<NotificationDetail notification={mockNotification} onBack={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Join Session')).toBeInTheDocument();
  });

  it('shows go to source button when path is resolved', () => {
    const notificationWithLink = { ...mockNotification, link: '/teacher/sessions/456' };
    render(<NotificationDetail notification={notificationWithLink} onBack={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByText('Go to source')).toBeInTheDocument();
  });
});