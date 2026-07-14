import type { ReactNode } from 'react';
import { MessageCircle, ChevronRight } from 'lucide-react';
import { Card, CardBody, CardDescription, CardHeader, CardTitle } from '@/core/design-system/components/Card';
import { Avatar } from '@/core/design-system/components/Avatar';
import { Badge } from '@/core/design-system/components/Badge';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * DiscussionCard — discussion / intervention thread card.
 */
export interface DiscussionParticipant {
  name: string;
  src?: string;
}

export interface DiscussionCardProps {
  title: string;
  prompt?: ReactNode;
  initiator?: string;
  replyCount?: number;
  participants?: DiscussionParticipant[];
  tags?: string[];
  onJoin?: () => void;
  isLoading?: boolean;
  className?: string;
}

export function DiscussionCard({
  title,
  prompt,
  initiator,
  replyCount = 0,
  participants = [],
  tags,
  onJoin,
  isLoading,
  className,
}: DiscussionCardProps) {
  const visibleParticipants = participants.slice(0, 4);
  const overflow = Math.max(0, participants.length - visibleParticipants.length);

  return (
    <Card
      className={cn(
        'border-l-4 border-l-edu-discussion',
        isLoading && 'animate-pulse',
        className,
      )}
    >
      <CardHeader>
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span
            className="h-8 w-8 rounded-full bg-edu-discussion-bg text-edu-discussion inline-flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <MessageCircle className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <CardTitle className="truncate">{title}</CardTitle>
            {initiator ? (
              <CardDescription>Started by {initiator}</CardDescription>
            ) : null}
          </div>
        </div>
        {onJoin ? (
          <button
            type="button"
            onClick={onJoin}
            className="h-9 px-3 rounded-md text-body-sm font-medium text-text-brand hover:bg-subtle transition-colors duration-fast inline-flex items-center gap-1"
            aria-label={`Join discussion: ${title}`}
          >
            Join
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </CardHeader>
      {(prompt || tags || participants.length > 0) && (
        <CardBody className="flex flex-col gap-3">
          {prompt ? (
            <p className="text-body-sm text-text-secondary m-0 line-clamp-3">{prompt}</p>
          ) : null}
          {tags && tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Badge key={tag} variant="neutral">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : null}
          {participants.length > 0 || replyCount > 0 ? (
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {visibleParticipants.map((p, idx) => (
                    <Avatar
                      key={`${p.name}-${idx}`}
                      name={p.name}
                      src={p.src}
                      size="xs"
                      className="ring-2 ring-surface"
                    />
                  ))}
                </div>
                {overflow > 0 ? (
                  <span className="text-caption text-text-tertiary">
                    +{overflow} more
                  </span>
                ) : null}
              </div>
              <span className="text-caption text-text-tertiary">
                {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
              </span>
            </div>
          ) : null}
        </CardBody>
      )}
    </Card>
  );
}