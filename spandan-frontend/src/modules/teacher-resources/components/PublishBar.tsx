import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '@/core/design-system/components/Card';
import { Button } from '@/core/design-system/components/Button';

interface PublishBarProps {
  sessionId: string;
  total: number;
  published: number;
  draft: number;
  onPublishAll: (sessionId: string) => Promise<void>;
  onUnpublishAll: (sessionId: string) => Promise<void>;
}

export function PublishBar({
  sessionId,
  total,
  published,
  draft,
  onPublishAll,
  onUnpublishAll,
}: PublishBarProps) {
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'publish' | 'unpublish' | null>(null);

  const handlePublishAll = async () => {
    if (confirmAction !== 'publish') {
      setConfirmAction('publish');
      return;
    }
    setConfirmAction(null);
    setPublishing(true);
    try {
      await onPublishAll(sessionId);
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublishAll = async () => {
    if (confirmAction !== 'unpublish') {
      setConfirmAction('unpublish');
      return;
    }
    setConfirmAction(null);
    setUnpublishing(true);
    try {
      await onUnpublishAll(sessionId);
    } finally {
      setUnpublishing(false);
    }
  };

  const handleCancel = () => setConfirmAction(null);

  return (
    <Card className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2 text-body-sm text-text-secondary">
        <CheckCircle2 className="h-4 w-4 text-feedback-success" />
        <span className="font-medium text-text-primary">{published}</span>
        <span>published</span>
        <span className="text-text-tertiary">/</span>
        <XCircle className="h-4 w-4 text-feedback-error" />
        <span className="font-medium text-text-primary">{draft}</span>
        <span>draft</span>
        <span className="text-text-tertiary ml-1">({total} total)</span>
      </div>

      <div className="flex items-center gap-2">
        {confirmAction === 'publish' && (
          <div className="flex items-center gap-2 text-body-sm text-text-secondary">
            <span>Publish all {draft} drafts?</span>
            <Button size="sm" variant="ghost" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        )}
        {confirmAction === 'unpublish' && (
          <div className="flex items-center gap-2 text-body-sm text-text-secondary">
            <span>Unpublish all {published} resources?</span>
            <Button size="sm" variant="ghost" onClick={handleCancel}>
              Cancel
            </Button>
          </div>
        )}

        <Button
          variant="success"
          size="sm"
          loading={publishing}
          disabled={draft === 0 || publishing || unpublishing}
          onClick={handlePublishAll}
        >
          Publish All
        </Button>
        <Button
          variant="danger"
          size="sm"
          loading={unpublishing}
          disabled={published === 0 || publishing || unpublishing}
          onClick={handleUnpublishAll}
        >
          Unpublish All
        </Button>
      </div>
    </Card>
  );
}
