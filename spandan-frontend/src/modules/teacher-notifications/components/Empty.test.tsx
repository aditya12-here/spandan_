import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '../components/Empty';

describe('EmptyState', () => {
  it('renders default empty message', () => {
    render(<EmptyState />);
    expect(screen.getByText('No notifications yet.')).toBeInTheDocument();
  });

  it('renders search empty message when searchTerm provided', () => {
    render(<EmptyState searchTerm="test" />);
    expect(screen.getByText('No notifications match your search.')).toBeInTheDocument();
  });

  it('renders bell off icon', () => {
    render(<EmptyState />);
    expect(screen.getByTestId('empty-bell-icon')).toBeInTheDocument();
  });
});