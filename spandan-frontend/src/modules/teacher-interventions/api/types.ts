import type { Iso8601Date } from '@/core/api/types';

export type AcknowledgementOption =
  | 'REPEAT_SESSION_REQUIRED'
  | 'NOTES_ARE_SUFFICIENT'
  | 'RESOURCES_ARE_SUFFICIENT'
  | 'NO_FURTHER_HELP_NEEDED';

export interface CreateNoteRequest {
  title: string;
  content: string;
}

export interface UpdateNoteRequest {
  title?: string;
  content?: string;
}

export interface CreateDiscussionRequest {
  title: string;
  body: string;
}

export interface UpdateDiscussionRequest {
  title?: string;
  body?: string;
}

export interface CreateResourceRequest {
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
}

export interface CreateRepeatSessionRequest {
  originalDate: string;
  repeatDate: string;
  notes?: string;
}

export interface UpdateRepeatSessionRequest {
  repeatDate?: string;
  notes?: string;
}

export interface PublishRequest {
  sections: ('notes' | 'discussions' | 'resources' | 'repeat')[];
  message?: string;
}

export interface AcknowledgementSummaryDTO {
  sessionId: string;
  totalStudents: number;
  acknowledgements: {
    option: AcknowledgementOption;
    count: number;
    percentage: number;
  }[];
}

export interface InterventionEffectivenessDTO {
  sessionId: string;
  interventionTypes: ('notes' | 'discussions' | 'resources' | 'repeat')[];
  publishedAt: Iso8601Date;
  metrics: {
    studentReached: number;
    acknowledgementRate: number;
    accuracyImprovement?: number;
    participationChange?: number;
    repeatSessionAttendance?: number;
  };
}

export interface TeacherNoteDTO {
  id: string;
  sessionId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiscussionDTO {
  id: string;
  sessionId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceDTO {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  createdAt: string;
}

export interface RepeatSessionDTO {
  sessionId: string;
  originalDate: string;
  repeatDate: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}
