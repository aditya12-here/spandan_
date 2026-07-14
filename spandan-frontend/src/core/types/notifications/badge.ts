export interface BadgeCount {
  total: number;
  unread: number;
  byType: Record<string, number>;
}

export type BadgeType =
  | 'notification'
  | 'message'
  | 'assignment'
  | 'feedback'
  | 'alert';

export interface BadgeUpdate {
  type: BadgeType;
  count: number;
  previousCount: number;
  timestamp: string;
}
