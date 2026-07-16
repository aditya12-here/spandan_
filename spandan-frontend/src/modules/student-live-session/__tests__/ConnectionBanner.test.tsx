import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConnectionBanner } from '../components/ConnectionBanner';

describe('ConnectionBanner', () => {
  it('renders nothing when connected', () => {
    const { container } = render(<ConnectionBanner isConnected={true} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders reconnection message when disconnected', () => {
    render(<ConnectionBanner isConnected={false} />);
    expect(screen.getByText(/reconnecting/i)).toBeInTheDocument();
  });

  it('renders custom message', () => {
    render(<ConnectionBanner isConnected={false} message="Custom message" />);
    expect(screen.getByText('Custom message')).toBeInTheDocument();
  });
});
