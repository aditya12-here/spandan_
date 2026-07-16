import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnswerOption } from '../components/AnswerOption';

const defaultProps = {
  id: 'opt-1',
  text: 'Paris',
  index: 0,
  selected: false,
  disabled: false,
  revealed: false,
  isCorrect: false,
  isIncorrect: false,
  onSelect: vi.fn(),
};

describe('AnswerOption', () => {
  it('renders label letter and text', () => {
    render(<AnswerOption {...defaultProps} />);
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
  });

  it('calls onSelect when clicked', () => {
    const onSelect = vi.fn();
    render(<AnswerOption {...defaultProps} onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Paris'));
    expect(onSelect).toHaveBeenCalledWith('opt-1');
  });

  it('does not call onSelect when disabled', () => {
    const onSelect = vi.fn();
    render(<AnswerOption {...defaultProps} disabled onSelect={onSelect} />);
    fireEvent.click(screen.getByText('Paris'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('shows Correct label when revealed and correct', () => {
    render(<AnswerOption {...defaultProps} revealed isCorrect />);
    expect(screen.getByText('Correct')).toBeInTheDocument();
  });
});
