import { z } from 'zod/v4';

const baseSchema = z.object({
  questionText: z.string().min(1, 'Question statement is required'),
  questionType: z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER']),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
});

export const questionSchema = baseSchema.superRefine((data, ctx) => {
  if (data.questionType === 'MCQ') {
    if (!data.options || data.options.length !== 4) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['options'], message: 'MCQ requires exactly 4 options' });
    }
    (data.options ?? []).forEach((opt, i) => {
      if (opt.trim() === '') {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['options', i], message: 'Option cannot be empty' });
      }
    });
    if (data.correctAnswer.trim() === '') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['correctAnswer'], message: 'Correct answer must be selected' });
    }
  }
  if (data.questionType === 'TRUE_FALSE') {
    if (data.correctAnswer !== 'true' && data.correctAnswer !== 'false') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['correctAnswer'], message: 'Correct answer must be true or false' });
    }
  }
  if (data.questionType === 'SHORT_ANSWER') {
    if (data.correctAnswer.trim() === '') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['correctAnswer'], message: 'Correct answer is required' });
    }
  }
});
