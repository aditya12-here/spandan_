export interface NotificationPayload {
  id: string;
  title: string;
  body: string;
  kind: 'info' | 'warning' | 'success' | 'error';
  actionUrl?: string;
  imageUrl?: string;
}

export interface PollUpdatePayload {
  sessionId: string;
  questionId: string;
  status: 'active' | 'closed' | 'pending';
  startedAt: string;
  endedAt?: string;
  totalResponses?: number;
}

export interface SessionPayload {
  sessionId: string;
  classId: string;
  status: 'active' | 'paused' | 'ended';
  participantCount: number;
  startedAt: string;
}
