import type { Iso8601Date } from '@/core/api/types';

export interface TranscriptSegmentDTO {
  id: string;
  sessionId: string;
  sequenceNumber: number;
  startTime: number;
  endTime: number;
  speakerLabel: string;
  text: string;
  confidence: number;
}

export interface TranscriptDTO {
  sessionId: string;
  sessionTitle: string;
  segments: TranscriptSegmentDTO[];
  totalDuration: number;
}

export interface TranscriptSearchMatch {
  segmentId: string;
  text: string;
  startTime: number;
  speakerLabel: string;
}

export type GenerationStatus = 'PENDING' | 'GENERATING' | 'GENERATED' | 'FAILED';

export interface GenerateQuestionsRequest {
  sessionId: string;
  transcriptId: string;
}

export interface CreatedResponse {
  id: string;
}

export interface StatusResponse {
  setId: string;
  generationStatus: GenerationStatus;
  questionCount: number;
  createdAt: Iso8601Date;
}
