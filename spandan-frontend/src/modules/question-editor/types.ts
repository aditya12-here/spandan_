import type { QuestionType } from '@/modules/teacher-question-generation/api/types';

export interface QuestionEditorFormValues {
  questionText: string;
  questionType: QuestionType;
  options: string[];
  correctAnswer: string;
}

export interface SavePayload {
  questionText: string;
  questionType: QuestionType;
  options: Record<string, string> | null;
  correctAnswer: string;
}

export interface PublishPayload {
  setId: string;
}

export interface PublishResponse {
  setId: string;
  publishedAt: string;
  status: 'PUBLISHED';
}

export interface QuestionMetadata {
  id: string;
  createdAt: string;
}
