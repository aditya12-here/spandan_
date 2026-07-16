import { MessageSquare } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import type { DiscussionDTO } from '../types';

interface DiscussionsSectionProps {
  discussions: DiscussionDTO[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

function DiscussionCard({ discussion }: { discussion: DiscussionDTO }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-2">
      <h3 className="font-semibold text-gray-900">{discussion.title}</h3>
      <p className="text-sm text-gray-600 whitespace-pre-wrap">{discussion.body}</p>
      <p className="text-xs text-gray-400">
        {new Date(discussion.createdAt).toLocaleDateString()}
      </p>
    </div>
  );
}

export function DiscussionsSection({ discussions, isLoading, error, onRetry }: DiscussionsSectionProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Discussions</h2>
        <div className="space-y-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Discussions</h2>
        <ErrorBanner
          title="Failed to load discussions"
          retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined}
        />
      </section>
    );
  }

  if (!discussions?.length) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Discussions</h2>
        <EmptyState
          icon={<MessageSquare className="w-8 h-8" />}
          title="No discussions yet"
          description="The teacher has not posted any discussions for this session."
        />
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">Discussions</h2>
      <div className="space-y-3">
        {discussions.map((discussion) => (
          <DiscussionCard key={discussion.id} discussion={discussion} />
        ))}
      </div>
    </section>
  );
}
