import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BroadcastAnnouncementDialog } from '../components/BroadcastAnnouncementDialog';

const defaultProps = {
  open: true,
  onClose: vi.fn(),
  onConfirm: vi.fn(),
  sending: false,
  activeSessionCount: 3,
};

describe('BroadcastAnnouncementDialog', () => {
  it('renders when open', () => {
    render(<BroadcastAnnouncementDialog {...defaultProps} />);
    expect(screen.getByText('Broadcast Announcement')).toBeInTheDocument();
    expect(screen.getByText('Send an institutional announcement to all active sessions.')).toBeInTheDocument();
  });

  it('shows active session count', () => {
    render(<BroadcastAnnouncementDialog {...defaultProps} activeSessionCount={5} />);
    expect(screen.getByText('5 sessions currently live')).toBeInTheDocument();
  });

  it('calls onConfirm with message and target', () => {
    const onConfirm = vi.fn();
    render(<BroadcastAnnouncementDialog {...defaultProps} onConfirm={onConfirm} />);

    const textarea = screen.getByLabelText('Announcement message');
    fireEvent.change(textarea, { target: { value: 'Test announcement' } });

    fireEvent.click(screen.getByRole('button', { name: /Send to all 3 active sessions/ }));
    expect(onConfirm).toHaveBeenCalledWith('Test announcement', true);
  });

  it('disables send button when message is empty', () => {
    render(<BroadcastAnnouncementDialog {...defaultProps} />);
    expect(screen.getByRole('button', { name: /Send to all 3 active sessions/ })).toBeDisabled();
  });

  it('shows sending state', () => {
    render(<BroadcastAnnouncementDialog {...defaultProps} sending={true} />);
    const textarea = screen.getByLabelText('Announcement message');
    fireEvent.change(textarea, { target: { value: 'Test' } });
    expect(screen.getByRole('button', { name: /Cancel/ })).toBeDisabled();
  });

  it('calls onClose on cancel', () => {
    const onClose = vi.fn();
    render(<BroadcastAnnouncementDialog {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /Cancel/ }));
    expect(onClose).toHaveBeenCalled();
  });
});
