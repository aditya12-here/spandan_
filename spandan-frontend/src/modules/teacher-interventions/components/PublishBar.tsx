import { Button } from '@/core/design-system/components';

interface PublishBarProps {
  sessionId: string | null;
  isPublished: boolean;
  isPublishing: boolean;
  onPublish: () => void;
  hasContent: boolean;
}

function PublishBar({
  sessionId,
  isPublished,
  isPublishing,
  onPublish,
  hasContent,
}: PublishBarProps) {
  if (!sessionId) return null;
  if (isPublished) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
        <span className="text-sm font-medium text-green-700">Published</span>
        <span className="text-xs text-green-500">
          — interventions are visible to students.
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
      <span className="text-sm text-amber-700">
        Interventions are not yet visible to students.
      </span>
      <Button
        onClick={onPublish}
        disabled={!hasContent || isPublishing || !sessionId}
        loading={isPublishing}
      >
        Publish
      </Button>
    </div>
  );
}

export { PublishBar };
