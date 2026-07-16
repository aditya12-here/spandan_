import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuditLogTable } from '../components/AuditLogTable';

const mockAuditResult = vi.fn();

vi.mock('../hooks/useAuditLog', () => ({
  useAuditLog: (...args: unknown[]) => mockAuditResult(...args),
}));

describe('AuditLogTable', () => {
  beforeEach(() => {
    mockAuditResult.mockReset();
  });

  it('shows loading skeleton', () => {
    mockAuditResult.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = render(<AuditLogTable />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('shows error state', () => {
    mockAuditResult.mockReturnValue({
      data: undefined, isLoading: false, isError: true, error: new Error('Failed'), refetch: vi.fn(),
    });
    render(<AuditLogTable />);
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('shows empty state', () => {
    mockAuditResult.mockReturnValue({
      data: { items: [], total: 0, page: 1, pageSize: 20 }, isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<AuditLogTable />);
    expect(screen.getByText('No audit entries')).toBeInTheDocument();
  });

  it('renders audit entries', () => {
    mockAuditResult.mockReturnValue({
      data: {
        items: [
          { id: '1', action: 'admin_action', actorName: 'Admin User', actorId: 'a1', targetType: 'system', targetId: 't1', detail: 'Restarted the auth service', timestamp: new Date().toISOString() },
          { id: '2', action: 'session_terminated', actorName: 'Moderator', actorId: 'a2', targetType: 'session', targetId: 's1', detail: 'Terminated quiz due to content issue', timestamp: new Date().toISOString() },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      },
      isLoading: false, isError: false, error: null, refetch: vi.fn(),
    });
    render(<AuditLogTable />);

    expect(screen.getByText('Admin Action')).toBeInTheDocument();
    expect(screen.getByText('Session Terminated')).toBeInTheDocument();
    expect(screen.getByText('Restarted the auth service')).toBeInTheDocument();
    expect(screen.getByText('by Admin User')).toBeInTheDocument();
    expect(screen.getByText('by Moderator')).toBeInTheDocument();
  });
});
