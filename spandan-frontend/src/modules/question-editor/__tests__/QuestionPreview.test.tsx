import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QuestionPreview } from '../components/QuestionPreview';
import type { QuestionEditorFormValues } from '../types';

describe('QuestionPreview', () => {
  it('shows placeholder when questionText is empty', () => {
    render(
      <QuestionPreview
        values={{ questionText: '', questionType: 'MCQ', options: ['', '', '', ''], correctAnswer: '' }}
      />,
    );
    expect(screen.getByText('Enter a question statement to see a preview.')).toBeInTheDocument();
  });

  it('renders question text and type badge', () => {
    const values: QuestionEditorFormValues = {
      questionText: 'What is 2+2?',
      questionType: 'MCQ',
      options: ['3', '4', '5', '6'],
      correctAnswer: 'B',
    };
    render(<QuestionPreview values={values} />);
    expect(screen.getByText('What is 2+2?')).toBeInTheDocument();
    expect(screen.getByText('Multiple Choice')).toBeInTheDocument();
  });

  it('highlights correct answer for MCQ', () => {
    const values: QuestionEditorFormValues = {
      questionText: 'Test?',
      questionType: 'MCQ',
      options: ['A', 'B', 'C', 'D'],
      correctAnswer: 'B',
    };
    render(<QuestionPreview values={values} />);
    const correctBadges = screen.getAllByText('Correct');
    expect(correctBadges.length).toBeGreaterThanOrEqual(1);
  });

  it('renders True/False options', () => {
    const values: QuestionEditorFormValues = {
      questionText: 'Is the sky blue?',
      questionType: 'TRUE_FALSE',
      options: [],
      correctAnswer: 'true',
    };
    render(<QuestionPreview values={values} />);
    expect(screen.getByText('true')).toBeInTheDocument();
    expect(screen.getByText('false')).toBeInTheDocument();
  });

  it('renders short answer expected value', () => {
    const values: QuestionEditorFormValues = {
      questionText: 'What is 2+2?',
      questionType: 'SHORT_ANSWER',
      options: [],
      correctAnswer: '4',
    };
    render(<QuestionPreview values={values} />);
    expect(screen.getByText('Expected answer:')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
  });
});
