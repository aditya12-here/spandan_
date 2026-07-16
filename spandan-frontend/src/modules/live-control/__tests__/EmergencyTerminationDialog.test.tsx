import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmergencyTerminationDialog } from '../components/EmergencyTerminationDialog';

const defaultProps = {
  open: true,
  onClose: vi.fn(),
  sessionTitle: 'Quiz A',
  onConfirm: vi.fn(),
  confirming: false,
};

describe('EmergencyTerminationDialog', () => {
  it('renders when open', () => {
    render(<EmergencyTerminationDialog {...defaultProps} />);
    expect(screen.getByText('Emergency Session Termination')).toBeInTheDocument();
    expect(screen.getByText(/Quiz A/)).toBeInTheDocument();
  });

  it('lists all emergency reasons', () => {
    render(<EmergencyTerminationDialog {...defaultProps} />);
    expect(screen.getByText('Platform Failure')).toBeInTheDocument();
    expect(screen.getByText('Security Incident')).toBeInTheDocument();
    expect(screen.getByText('Incorrect Session')).toBeInTheDocument();
    expect(screen.getByText('Institutional Emergency')).toBeInTheDocument();
  });

  it('calls onConfirm when reason selected and confirmed', () => {
    const onConfirm = vi.fn();
    render(<EmergencyTerminationDialog {...defaultProps} onConfirm={onConfirm} />);

    fireEvent.click(screen.getByText('Platform Failure'));
    fireEvent.click(screen.getByRole('button', { name: /Terminate — Platform Failure/ }));
    expect(onConfirm).toHaveBeenCalledWith('PLATFORM_FAILURE', '');
  });

  it('disables confirm button when no reason selected', () => {
    render(<EmergencyTerminationDialog {...defaultProps} />);
    expect(screen.getByRole('button', { name: /Select a reason/ })).toBeDisabled();
  });
});
