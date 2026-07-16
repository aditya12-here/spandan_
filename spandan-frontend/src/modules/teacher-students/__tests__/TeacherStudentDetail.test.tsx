import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, useParams } from 'react-router-dom';
import { TeacherStudentDetail } from '../TeacherStudentDetail';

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

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useParams: vi.fn() };
});

vi.mock('@/core/utils/date', () => ({
  parseIsoDate: () => new Date('2026-01-15'),
  formatDate: () => 'Jan 15, 2026',
}));

const mockDetail = vi.fn();
const mockSummary = vi.fn();
const mockCohort = vi.fn();
const mockCategories = vi.fn();

vi.mock('../api/queries', () => ({
  useStudentDetail: (...args: unknown[]) => mockDetail(...args),
  useStudentSummary: (...args: unknown[]) => mockSummary(...args),
  useStudentCohortHistory: (...args: unknown[]) => mockCohort(...args),
}));

vi.mock('@/modules/teacher-analytics/api/queries', () => ({
  useStudentCategories: (...args: unknown[]) => mockCategories(...args),
}));

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>,
  );
}

describe('TeacherStudentDetail', () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.mocked(useParams).mockReturnValue({ studentId: 'student-1' });
    mockDetail.mockReset();
    mockSummary.mockReset();
    mockCohort.mockReset();
    mockCategories.mockReset();
  });

  it('shows loading state', () => {
    mockDetail.mockReturnValue({ data: undefined, isLoading: true, isError: false, error: null, refetch: vi.fn() });
    mockSummary.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCohort.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCategories.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    const { container } = renderWithProviders(<TeacherStudentDetail />);
    const skeletons = container.querySelectorAll('[aria-hidden="true"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(1);
  });

  it('shows error state when detail fails', () => {
    mockDetail.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error('Not found'), refetch: vi.fn() });
    mockSummary.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCohort.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCategories.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<TeacherStudentDetail />);
    expect(screen.getByText('Failed to load student details.')).toBeTruthy();
  });

  it('shows not-found state when no studentId param', () => {
    vi.mocked(useParams).mockReturnValue({ studentId: undefined });
    mockDetail.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockSummary.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCohort.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCategories.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<TeacherStudentDetail />);
    expect(screen.getByText('Student not found.')).toBeTruthy();
  });

  it('renders student detail with all sections', () => {
    mockDetail.mockReturnValue({
      data: {
        studentId: 'student-1',
        fullName: 'Aditya Sharma',
        email: 'aditya@example.com',
        joinedAt: '2026-01-15T00:00:00Z',
        totalSessions: 12,
        averageAccuracy: 85,
        averageParticipation: 72,
        lastActiveAt: '2026-07-14T10:00:00Z',
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    mockSummary.mockReturnValue({
      data: { accuracy: 85, participation: 72, sessionsCompleted: 12, questionsAnswered: 60, correctAnswers: 51, trend: 'improving' },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    mockCohort.mockReturnValue({
      data: [{ action: 'joined', date: '2026-01-15T00:00:00Z' }],
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    mockCategories.mockReturnValue({
      data: {
        data: [
          { studentId: 'student-1', fullName: 'Aditya Sharma', accuracy: 85, participation: 72, accuracyCategory: 'high', participationCategory: 'high' },
        ],
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    renderWithProviders(<TeacherStudentDetail />);
    expect(screen.getByText('Aditya Sharma')).toBeTruthy();
    expect(screen.getByText('aditya@example.com')).toBeTruthy();
    expect(screen.getByText('Accuracy')).toBeTruthy();
    expect(screen.getByText('Participation')).toBeTruthy();
    expect(screen.getByText('Sessions Completed')).toBeTruthy();
    expect(screen.getAllByText('Joined').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Cohort History')).toBeTruthy();
    expect(screen.getByText('Student Information')).toBeTruthy();
  });

  it('includes back button', () => {
    mockDetail.mockReturnValue({
      data: { studentId: 'student-1', fullName: 'Aditya Sharma', email: 'a@b.com', joinedAt: '2026-01-15T00:00:00Z', totalSessions: 5, averageAccuracy: 80, averageParticipation: 70 },
      isLoading: false,
      isError: false,
      error: null,
      refetch: vi.fn(),
    });
    mockSummary.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCohort.mockReturnValue({ data: [], isLoading: false, isError: false, error: null, refetch: vi.fn() });
    mockCategories.mockReturnValue({ data: undefined, isLoading: false, isError: false, error: null, refetch: vi.fn() });
    renderWithProviders(<TeacherStudentDetail />);
    expect(screen.getByText('← Back')).toBeTruthy();
  });
});
