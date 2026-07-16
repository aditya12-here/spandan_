import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuestionSelector } from '../components/QuestionSelector';
import type { QuestionLibraryItem } from '../types';

const mockQuestions: QuestionLibraryItem[] = [
  { id: 'q1', questionText: 'What is 2+2?', questionType: 'MCQ', correctAnswer: '4', createdAt: '2026-01-01' },
  { id: 'q2', questionText: 'Is the sky blue?', questionType: 'TRUE_FALSE', correctAnswer: 'True', createdAt: '2026-01-02' },
  { id: 'q3', questionText: 'Explain gravity', questionType: 'SHORT_ANSWER', correctAnswer: 'A force', createdAt: '2026-01-03' },
];

const defaultProps = {
  data: { items: mockQuestions, total: 3, page: 1, pageSize: 20 },
  isLoading: false,
  isError: false,
  error: null,
  refetch: vi.fn(),
  selectedIds: [],
  onSelect: vi.fn(),
};

describe('QuestionSelector', () => {
  it('renders loading state', () => {
    render(<QuestionSelector {...defaultProps} isLoading={true} data={undefined} />);
    expect(screen.getByText('Loading questions...')).toBeDefined();
  });

  it('renders error state', () => {
    render(
      <QuestionSelector
        {...defaultProps}
        isError={true}
        error={new Error('Failed')}
        data={undefined}
      />,
    );
    expect(screen.getByText('Failed to load questions')).toBeDefined();
  });

  it('renders empty state', () => {
    render(
      <QuestionSelector
        {...defaultProps}
        data={{ items: [], total: 0, page: 1, pageSize: 20 }}
      />,
    );
    expect(screen.getByText('No questions found')).toBeDefined();
  });

  it('renders question list', () => {
    render(<QuestionSelector {...defaultProps} />);
    expect(screen.getByText('What is 2+2?')).toBeDefined();
    expect(screen.getByText('Is the sky blue?')).toBeDefined();
    expect(screen.getByText('Explain gravity')).toBeDefined();
  });

  it('calls onSelect when toggling a question', () => {
    const onSelect = vi.fn();
    render(<QuestionSelector {...defaultProps} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('What is 2+2?'));
    expect(onSelect).toHaveBeenCalledWith(['q1']);
  });

  it('shows selected count', () => {
    render(<QuestionSelector {...defaultProps} selectedIds={['q1', 'q2']} />);
    expect(screen.getByText('2 questions selected')).toBeDefined();
  });

  it('filters by search query', () => {
    render(<QuestionSelector {...defaultProps} />);
    const searchInput = screen.getByPlaceholderText('Search questions...');
    fireEvent.change(searchInput, { target: { value: 'sky' } });
    expect(screen.getByText('Is the sky blue?')).toBeDefined();
    expect(screen.queryByText('What is 2+2?')).toBeNull();
  });

  it('selects all visible items', () => {
    const onSelect = vi.fn();
    render(<QuestionSelector {...defaultProps} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Select all'));
    expect(onSelect).toHaveBeenCalledWith(['q1', 'q2', 'q3']);
  });
});
