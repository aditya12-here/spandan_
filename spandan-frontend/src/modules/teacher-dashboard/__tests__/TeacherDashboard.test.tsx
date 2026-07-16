import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TeacherDashboard } from '../TeacherDashboard';

vi.mock('@/modules/teacher', () => ({
  useTeacherSession: () => ({ userId: 't1', role: 'TEACHER', fullName: 'Dr. Smith', email: 'smith@school.edu', currentPath: '/teacher/home', isLiveSessionActive: false }),
}));

vi.mock('@/modules/teacher/api', () => ({
  useSessionsList: () => ({ data: { items: [], total: 0, page: 1, pageSize: 20 }, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
}));

vi.mock('@/modules/notifications/api', () => ({
  useUnreadCount: () => ({ data: { count: 0 }, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useNotifications: () => ({ data: { items: [], hasMore: false }, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('TeacherDashboard', () => {
  it('renders the greeting banner', () => {
    renderWithRouter(<TeacherDashboard />);
    expect(screen.getByText(/Dr\. Smith/)).toBeInTheDocument();
  });

  it('renders all dashboard widgets', () => {
    renderWithRouter(<TeacherDashboard />);
    expect(screen.getByLabelText('Dashboard summary')).toBeInTheDocument();
    expect(screen.getByText('Active Sessions')).toBeInTheDocument();
    expect(screen.getByText('Upcoming Sessions')).toBeInTheDocument();
    expect(screen.getByText("Today's Sessions")).toBeInTheDocument();
    expect(screen.getByText('Active Session')).toBeInTheDocument();
    expect(screen.getByText('Pending Review')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('Recent Classroom Activity')).toBeInTheDocument();
    expect(screen.getByLabelText('Quick actions')).toBeInTheDocument();
  });

  it('renders the main landmark with accessible label', () => {
    renderWithRouter(<TeacherDashboard />);
    expect(screen.getByRole('main', { name: 'Teacher dashboard' })).toBeInTheDocument();
  });
});
