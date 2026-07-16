import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QuickActionShortcuts } from '../components/QuickActionShortcuts';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('QuickActionShortcuts', () => {
  it('renders the section heading', () => {
    renderWithRouter(<QuickActionShortcuts />);
    expect(screen.getByText('Quick Actions')).toBeInTheDocument();
  });

  it('renders all four action buttons', () => {
    renderWithRouter(<QuickActionShortcuts />);
    expect(screen.getByText('Create Session')).toBeInTheDocument();
    expect(screen.getByText('Generate Questions')).toBeInTheDocument();
    expect(screen.getByText('View Sessions')).toBeInTheDocument();
    expect(screen.getByText('View Notifications')).toBeInTheDocument();
  });

  it('renders the quick actions landmark', () => {
    renderWithRouter(<QuickActionShortcuts />);
    expect(screen.getByLabelText('Quick actions')).toBeInTheDocument();
  });
});
