import { describe, it, expect } from 'vitest';
import { questionSchema } from '../validation';

describe('questionSchema', () => {
  it('accepts valid MCQ', () => {
    const result = questionSchema.safeParse({
      questionType: 'MCQ',
      questionText: 'What is the capital of France?',
      options: ['London', 'Paris', 'Berlin', 'Madrid'],
      correctAnswer: 'B',
    });
    expect(result.success).toBe(true);
  });

  it('rejects MCQ with empty statement', () => {
    const result = questionSchema.safeParse({
      questionType: 'MCQ',
      questionText: '',
      options: ['A', 'B', 'C', 'D'],
      correctAnswer: 'A',
    });
    expect(result.success).toBe(false);
  });

  it('rejects MCQ with less than 4 options', () => {
    const result = questionSchema.safeParse({
      questionType: 'MCQ',
      questionText: 'Question?',
      options: ['A', 'B', 'C'],
      correctAnswer: 'A',
    });
    expect(result.success).toBe(false);
  });

  it('accepts valid TRUE_FALSE', () => {
    const result = questionSchema.safeParse({
      questionType: 'TRUE_FALSE',
      questionText: 'The sky is blue.',
      correctAnswer: 'true',
    });
    expect(result.success).toBe(true);
  });

  it('accepts valid SHORT_ANSWER', () => {
    const result = questionSchema.safeParse({
      questionType: 'SHORT_ANSWER',
      questionText: 'What is 2+2?',
      correctAnswer: '4',
    });
    expect(result.success).toBe(true);
  });

  it('rejects SHORT_ANSWER with empty answer', () => {
    const result = questionSchema.safeParse({
      questionType: 'SHORT_ANSWER',
      questionText: 'Question?',
      correctAnswer: '',
    });
    expect(result.success).toBe(false);
  });
});
