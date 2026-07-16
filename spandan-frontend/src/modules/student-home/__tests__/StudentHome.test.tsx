import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { StudentHome } from '../StudentHome';

vi.mock('@/modules/student', () => ({
  useStudentSession: () => ({ userId: 'u1', role: 'STUDENT', fullName: 'Alice', email: 'a@example.com', currentPath: '/student/home', isLiveSessionActive: false, activeSessionId: null }),
}));

vi.mock('@/modules/student/api', () => ({
  useStudentMetrics: () => ({ data: { accuracy: 0.9, participation: 0.8, streak: 7, correctCount: 45, incorrectCount: 5, notAnsweredCount: 1, averageResponseTimeMs: 3000 }, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
}));

vi.mock('@/modules/notifications/api', () => ({
  useUnreadCount: () => ({ data: { count: 3 }, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
  useNotifications: () => ({ data: { items: [
    { id: 'n1', kind: 'info', title: 'Quiz starting', body: '', link: null, read: false, createdAt: '2026-07-14T11:30:00Z' },
    { id: 'n2', kind: 'success', title: 'Quiz graded', body: 'You scored 8/10', link: null, read: true, createdAt: '2026-07-14T10:00:00Z' },
  ], hasMore: true }, isLoading: false, isError: false, error: null, refetch: vi.fn() }),
}));

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('StudentHome', () => {
  it('renders the greeting banner', () => {
    renderWithRouter(<StudentHome />);
    expect(screen.getByText(/Alice/)).toBeInTheDocument();
  });

  it('renders all dashboard widgets', () => {
    renderWithRouter(<StudentHome />);
    expect(screen.getByLabelText('Dashboard summary')).toBeInTheDocument();
    expect(screen.getByText('Participation Snapshot')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
  });

  it('renders the main landmark with accessible label', () => {
    renderWithRouter(<StudentHome />);
    expect(screen.getByRole('main', { name: 'Student dashboard' })).toBeInTheDocument();
  });

  it('renders stat values from mocked data', () => {
    renderWithRouter(<StudentHome />);
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
    expect(screen.getByText('7 correct')).toBeInTheDocument();
  });
});
