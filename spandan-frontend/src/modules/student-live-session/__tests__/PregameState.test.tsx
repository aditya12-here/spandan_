import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PregameState } from '../components/PregameState';

describe('PregameState', () => {
  it('renders welcome message', () => {
    render(<PregameState />);
    expect(screen.getByText(/welcome/i)).toBeInTheDocument();
  });

  it('includes name in greeting', () => {
    render(<PregameState fullName="Alice" />);
    expect(screen.getByText('Welcome, Alice')).toBeInTheDocument();
  });

  it('shows session active indicator when sessionId provided', () => {
    render(<PregameState sessionId="sess-1" />);
    expect(screen.getByText('Session active')).toBeInTheDocument();
  });
});
