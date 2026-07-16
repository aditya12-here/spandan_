import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AdminDashboard } from '../AdminDashboard';

const mockHealthResult = vi.fn();
const mockSessionsResult = vi.fn();

vi.mock('../hooks/usePlatformHealth', () => ({
  usePlatformHealth: (...args: unknown[]) => mockHealthResult(...args),
}));

vi.mock('@/modules/teacher/api/queries', () => ({
  useSessionsList: (...args: unknown[]) => mockSessionsResult(...args),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('AdminDashboard', () => {
  beforeEach(() => {
    mockHealthResult.mockReset();
    mockSessionsResult.mockReset();
  });

  it('renders both widgets with correct aria label', () => {
    mockHealthResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    mockSessionsResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });

    renderWithRouter(<AdminDashboard />);

    expect(screen.getByRole('main', { name: 'Admin dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Platform Health')).toBeInTheDocument();
    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
  });

  it('renders with data from both widgets', () => {
    mockHealthResult.mockReturnValue({
      data: { services: [{ name: 'Auth Service', status: 'UP', lastUpdated: new Date().toISOString() }], summary: 'UP' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    mockSessionsResult.mockReturnValue({
      data: { items: [], total: 0, page: 1, pageSize: 20 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithRouter(<AdminDashboard />);

    expect(screen.getByText('Auth Service')).toBeInTheDocument();
    expect(screen.getByText('No active sessions')).toBeInTheDocument();
  });
});
