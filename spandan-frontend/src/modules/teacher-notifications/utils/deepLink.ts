import type { TeacherNotificationDTO } from '../types';

const SOURCE_TYPE_ROUTE_MAP: Record<string, (id: string) => string> = {
  session: (id) => `/teacher/sessions/${id}`,
  'live-session': (id) => `/teacher/live-monitoring/${id}`,
  intervention: () => '/teacher/interventions',
  resource: () => '/teacher/resources',
  history: () => '/teacher/history',
};

export function resolveNotificationPath(notification: TeacherNotificationDTO): string | null {
  if (notification.link) return notification.link;
  if (notification.sourceType && notification.sourceId) {
    const builder = SOURCE_TYPE_ROUTE_MAP[notification.sourceType];
    if (builder) return builder(notification.sourceId);
  }
  return null;
}
