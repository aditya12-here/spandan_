import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuestionOrderEditor } from '../components/QuestionOrderEditor';
import type { QuestionLibraryItem } from '../types';

const mockQuestions: QuestionLibraryItem[] = [
  { id: 'q1', questionText: 'Question A', questionType: 'MCQ', correctAnswer: 'A', createdAt: '2026-01-01' },
  { id: 'q2', questionText: 'Question B', questionType: 'TRUE_FALSE', correctAnswer: 'True', createdAt: '2026-01-02' },
  { id: 'q3', questionText: 'Question C', questionType: 'SHORT_ANSWER', correctAnswer: 'C', createdAt: '2026-01-03' },
];

describe('QuestionOrderEditor', () => {
  it('renders questions in specified order', () => {
    render(
      <QuestionOrderEditor questions={mockQuestions} order={['q2', 'q1', 'q3']} onReorder={vi.fn()} />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items[0].textContent).toContain('Question B');
    expect(items[1].textContent).toContain('Question A');
    expect(items[2].textContent).toContain('Question C');
  });

  it('shows empty state when no questions', () => {
    render(<QuestionOrderEditor questions={[]} order={[]} onReorder={vi.fn()} />);
    expect(screen.getByText('No questions selected. Go back and select questions first.')).toBeDefined();
  });

  it('calls onReorder when moving up', () => {
    const onReorder = vi.fn();
    render(
      <QuestionOrderEditor questions={mockQuestions} order={['q1', 'q2', 'q3']} onReorder={onReorder} />,
    );
    const upButtons = screen.getAllByLabelText('Move question 2 up');
    fireEvent.click(upButtons[0]);
    expect(onReorder).toHaveBeenCalledWith(['q2', 'q1', 'q3']);
  });

  it('calls onReorder when moving down', () => {
    const onReorder = vi.fn();
    render(
      <QuestionOrderEditor questions={mockQuestions} order={['q1', 'q2', 'q3']} onReorder={onReorder} />,
    );
    const downButtons = screen.getAllByLabelText('Move question 1 down');
    fireEvent.click(downButtons[0]);
    expect(onReorder).toHaveBeenCalledWith(['q2', 'q1', 'q3']);
  });

  it('disables up button on first item', () => {
    render(
      <QuestionOrderEditor questions={mockQuestions} order={['q1', 'q2', 'q3']} onReorder={vi.fn()} />,
    );
    const firstUpButton = screen.getAllByLabelText('Move question 1 up')[0] as HTMLButtonElement;
    expect(firstUpButton.disabled).toBe(true);
  });

  it('disables down button on last item', () => {
    render(
      <QuestionOrderEditor questions={mockQuestions} order={['q1', 'q2', 'q3']} onReorder={vi.fn()} />,
    );
    const lastDownButton = screen.getAllByLabelText('Move question 3 down')[0] as HTMLButtonElement;
    expect(lastDownButton.disabled).toBe(true);
  });
});
