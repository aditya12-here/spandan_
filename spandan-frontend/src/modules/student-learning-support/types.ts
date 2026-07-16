interface TeacherNoteDTO {
  id: string;
  sessionId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  attachments?: ResourceDTO[];
}

interface DiscussionDTO {
  id: string;
  sessionId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

interface ResourceDTO {
  id: string;
  sessionId: string;
  title: string;
  description?: string;
  type: 'pdf' | 'video' | 'document' | 'link' | 'image' | 'other';
  url: string;
  sizeBytes?: number;
  mimeType?: string;
  publishStatus?: 'draft' | 'published';
  categoryId?: string;
  createdAt: string;
}

interface RepeatSessionDTO {
  sessionId: string;
  originalDate: string;
  repeatDate: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

type LearningSupportSection = 'notes' | 'discussions' | 'resources' | 'repeat';

interface LearningSupportQueryParams {
  sessionId?: string;
}

export type {
  TeacherNoteDTO,
  DiscussionDTO,
  ResourceDTO,
  RepeatSessionDTO,
  LearningSupportSection,
  LearningSupportQueryParams,
};
