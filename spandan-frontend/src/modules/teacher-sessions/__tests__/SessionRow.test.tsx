import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SessionRow } from '../components/SessionRow';
import type { SessionDTO } from '@/modules/teacher/api';

const mockSession: SessionDTO = {
  id: 'sess-1',
  title: 'Chapter 5 Review',
  courseId: 'math-101',
  teacherId: 'teacher-1',
  startsAt: '2026-07-15T10:00:00.000Z',
  endsAt: null,
  status: 'scheduled',
  questionCount: 10,
};

function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('SessionRow', () => {
  it('renders session title', () => {
    renderWithRouter(<SessionRow session={mockSession} />);
    expect(screen.getByText('Chapter 5 Review')).toBeTruthy();
  });

  it('renders course ID', () => {
    renderWithRouter(<SessionRow session={mockSession} />);
    expect(screen.getByText(/math-101/)).toBeTruthy();
  });

  it('renders question count', () => {
    renderWithRouter(<SessionRow session={mockSession} />);
    expect(screen.getByText(/10 questions/)).toBeTruthy();
  });

  it('renders Start button for scheduled session', () => {
    const onStart = vi.fn();
    renderWithRouter(<SessionRow session={mockSession} onStart={onStart} />);
    expect(screen.getByText('Start')).toBeTruthy();
  });

  it('renders End button for live session', () => {
    const onEnd = vi.fn();
    const liveSession = { ...mockSession, status: 'live' as const };
    renderWithRouter(<SessionRow session={liveSession} onEnd={onEnd} />);
    expect(screen.getByText('End')).toBeTruthy();
  });

  it('renders View button for ended session', () => {
    const endedSession = { ...mockSession, status: 'ended' as const, endsAt: '2026-07-15T11:00:00.000Z' };
    renderWithRouter(<SessionRow session={endedSession} />);
    expect(screen.getByText('View')).toBeTruthy();
  });
});
