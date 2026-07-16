import { useEffect } from 'react';

import type { EventType } from '@/core/websocket';
import { useStompTopic } from '@/core/websocket';
import { queryClient } from '@/core/state/queryClient';
import { queryKeys } from '@/core/api/queryKeys';
import { useAdminSession } from './useAdminSession';

export function useAdminNotificationsBridge(): void {
  const { userId } = useAdminSession();

  const topic = userId ? (`/user/${userId}/queue/notifications` as EventType) : null;
  const { lastMessage } = useStompTopic(topic ?? ('__disabled__' as EventType));

  useEffect(() => {
    if (!lastMessage) return;
    void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
  }, [lastMessage]);
}