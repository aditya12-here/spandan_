import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PublicationPreview } from '../components/PublicationPreview';
import type { QuestionLibraryItem } from '../types';
import type { SessionDTO } from '@/modules/teacher/api/sessionsService';

const mockSession: SessionDTO = {
  id: 's1',
  title: 'Math Quiz',
  courseId: 'c1',
  teacherId: 't1',
  startsAt: '2026-07-17T09:00:00Z',
  endsAt: null,
  status: 'live',
  questionCount: 5,
};

const mockQuestions: QuestionLibraryItem[] = [
  { id: 'q1', questionText: 'What is 2+2?', questionType: 'MCQ', correctAnswer: '4', createdAt: '2026-01-01' },
  { id: 'q2', questionText: 'Is the sky blue?', questionType: 'TRUE_FALSE', correctAnswer: 'True', createdAt: '2026-01-02' },
];

describe('PublicationPreview', () => {
  it('renders session details', () => {
    render(
      <PublicationPreview session={mockSession} questions={mockQuestions} order={['q1', 'q2']} />,
    );
    expect(screen.getByText('Math Quiz')).toBeDefined();
    expect(screen.getByText('Questions to publish (2)')).toBeDefined();
  });

  it('renders questions in specified order', () => {
    render(
      <PublicationPreview session={mockSession} questions={mockQuestions} order={['q2', 'q1']} />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items[0].textContent).toContain('Is the sky blue?');
    expect(items[1].textContent).toContain('What is 2+2?');
  });

  it('shows empty message when no questions in order', () => {
    render(
      <PublicationPreview session={mockSession} questions={mockQuestions} order={[]} />,
    );
    expect(screen.getByText('No questions to publish.')).toBeDefined();
  });

  it('handles missing session gracefully', () => {
    render(
      <PublicationPreview session={undefined} questions={mockQuestions} order={['q1']} />,
    );
    expect(screen.getByText('What is 2+2?')).toBeDefined();
  });

  it('renders correct answer for each question', () => {
    render(
      <PublicationPreview session={mockSession} questions={mockQuestions} order={['q1', 'q2']} />,
    );
    expect(screen.getByText(/Correct: 4/)).toBeDefined();
    expect(screen.getByText(/Correct: True/)).toBeDefined();
  });
});
