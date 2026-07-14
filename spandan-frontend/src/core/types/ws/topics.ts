export type Topic = string;

export interface TopicSubscription {
  topic: Topic;
  subscriberCount: number;
  subscribed: boolean;
  subscriptionId: string | null;
}

export interface TopicMap {
  notifications: `/user/${string}/queue/notifications`;
  poll: `/topic/poll/${string}`;
  session: `/topic/session/${string}`;
  user: `/user/${string}/queue/events`;
}
