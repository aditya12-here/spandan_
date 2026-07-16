import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { TeacherStudents } from '../TeacherStudents';

vi.mock('@/core/auth/useTeacherSession', () => ({
  useTeacherSession: () => ({
    classroomId: 'classroom-1',
    userId: 'teacher-1',
    role: 'TEACHER',
    fullName: 'Test Teacher',
    email: 'teacher@test.com',
    currentPath: '/teacher/students',
    isLiveSessionActive: false,
  }),
}));

const mockRoster = vi.fn();

vi.mock('../api/queries', () => ({
  useStudentRoster: (...args: unknown[]) => mockRoster(...args),
}));

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherStudents', () => {
  afterEach(cleanup);
  beforeEach(() => {
    mockRoster.mockReset();
  });

  it('renders page title', () => {
    mockRoster.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<TeacherStudents />);
    expect(screen.getByText('Students')).toBeTruthy();
  });

  it('renders search and filter bar', () => {
    mockRoster.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<TeacherStudents />);
    expect(screen.getByPlaceholderText('Search students by name...')).toBeTruthy();
    expect(screen.getByLabelText('Filter by accuracy category')).toBeTruthy();
    expect(screen.getByLabelText('Filter by participation category')).toBeTruthy();
  });

  it('shows loading state', () => {
    mockRoster.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithProviders(<TeacherStudents />);
    const skeletons = container.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(1);
  });

  it('shows error state', () => {
    mockRoster.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('Failed'), refetch: vi.fn() });
    renderWithProviders(<TeacherStudents />);
    expect(screen.getByText('Failed to load students.')).toBeTruthy();
  });

  it('renders student list when data is available', () => {
    mockRoster.mockReturnValue({
      data: [
        { studentId: 's1', fullName: 'Aditya Sharma', accuracy: 92, participation: 85, accuracyCategory: 'high', participationCategory: 'high' },
        { studentId: 's2', fullName: 'Priya Patel', accuracy: 65, participation: 70, accuracyCategory: 'medium', participationCategory: 'medium' },
      ],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<TeacherStudents />);
    expect(screen.getByText('Aditya Sharma')).toBeTruthy();
    expect(screen.getByText('Priya Patel')).toBeTruthy();
  });
});
