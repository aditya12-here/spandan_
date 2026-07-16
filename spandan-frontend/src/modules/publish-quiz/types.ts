import type { QuestionType } from '@/modules/teacher-question-generation/api/types';

export interface WizardState {
  step: number;
  selectedQuestionIds: string[];
  selectedSessionId: string | null;
  questionOrder: string[];
}

export type WizardAction =
  | { type: 'SELECT_QUESTIONS'; questionIds: string[] }
  | { type: 'SELECT_SESSION'; sessionId: string }
  | { type: 'REORDER_QUESTIONS'; questionOrder: string[] }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'GO_TO_STEP'; step: number }
  | { type: 'RESET' };

export interface QuestionLibraryItem {
  id: string;
  questionText: string;
  questionType: QuestionType;
  correctAnswer: string;
  createdAt: string;
}

export interface PublishQuestionsRequest {
  questionIds: string[];
}

export interface PublishQuestionsResponse {
  sessionId: string;
  questionCount: number;
  order: number[];
  status: 'PUBLISHED';
}
