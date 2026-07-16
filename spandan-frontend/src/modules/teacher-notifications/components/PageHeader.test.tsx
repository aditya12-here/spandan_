import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageHeader } from '../components/PageHeader';

describe('PageHeader', () => {
  it('renders notifications title', () => {
    render(<PageHeader />);
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  it('does not show unread badge when count is 0', () => {
    render(<PageHeader />);
    expect(screen.queryByText(/unread/i)).not.toBeInTheDocument();
  });
});