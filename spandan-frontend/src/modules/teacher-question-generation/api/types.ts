import type { Iso8601Date } from '@/core/api/types';

export type GenerationStatus = 'PENDING' | 'GENERATING' | 'GENERATED' | 'FAILED';

export type DraftStatus = 'DRAFT' | 'PUBLISHED';

export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER';

export interface GenerateRequest {
  sessionId: string;
  transcriptId: string;
  lectureId?: string;
  sectionId?: string;
  subsectionId?: string;
  aiProvider?: string;
}

export interface GeneratedQuestionDTO {
  id: string;
  questionType: QuestionType;
  questionText: string;
  options: Record<string, string> | null;
  correctAnswer: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  questionSequence: number;
  generatedAt: Iso8601Date;
  generationModel: string;
  generationVersion: string;
  status: DraftStatus;
}

export interface QuestionSetDTO {
  id: string;
  sessionId: string;
  transcriptId: string;
  teacherId: string;
  lectureId: string | null;
  attemptNumber: number;
  aiProvider: string;
  generationStatus: GenerationStatus;
  savedFlag: boolean;
  createdAt: Iso8601Date;
  expiryAt: Iso8601Date | null;
  questions: GeneratedQuestionDTO[];
}

export interface StatusResponse {
  setId: string;
  generationStatus: GenerationStatus;
  questionCount: number;
  createdAt: Iso8601Date;
}

export interface CreatedResponse {
  id: string;
}

export interface LocalDraft {
  questionId: string;
  questionText: string;
  options: Record<string, string> | null;
  correctAnswer: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}
