/**
 * useStudentNotificationsBridge — subscribe to the student's notification
 * queue over STOMP and invalidate the notifications query cache whenever
 * a new message arrives.
 *
 * Side-effect hook (no return value). Mounted once inside the student
 * workspace; the dispatcher + subscription manager handle ref-counting
 * and cleanup on unmount.
 *
 * The topic matches the backend convention documented in
 * `spandan-realtime-communication-service/context.md`:
 *   `/user/{userId}/queue/notifications`
 */

import { useEffect } from 'react';

import { useStompTopic } from '@/core/websocket';
import { queryClient } from '@/core/state/queryClient';
import { queryKeys } from '@/core/api/queryKeys';
import { useAuthStore } from '@/core/state/stores/authStore';

export function useStudentNotificationsBridge(): void {
  const userId = useAuthStore((s) => s.user?.userId ?? null);

  const topic = userId ? `/user/${userId}/queue/notifications` : null;
  const { lastMessage } = useStompTopic(topic ?? '__disabled__');

  // Invalidate the notifications namespace whenever a new message arrives.
  // This is the only invalidation pattern the student module adds — it
  // covers both the list and the unread-count queries in one call.
  useEffect(() => {
    if (!lastMessage) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
  }, [lastMessage]);
}
