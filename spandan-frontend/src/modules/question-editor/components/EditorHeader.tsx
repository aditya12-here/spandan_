import { Button } from '@/core/design-system/components/Button';
import { Badge } from '@/core/design-system/components/Badge';

interface EditorHeaderProps {
  isPreview: boolean;
  isSaving: boolean;
  isSaved: boolean;
  canPublish: boolean;
  isPublishing: boolean;
  onTogglePreview: () => void;
  onPublish: () => void;
}

export function EditorHeader({
  isPreview,
  isSaving,
  isSaved,
  canPublish,
  isPublishing,
  onTogglePreview,
  onPublish,
}: EditorHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <h1 className="text-h3 font-semibold text-text-primary m-0">Question Editor</h1>
        {isSaving && <Badge variant="warning">Saving...</Badge>}
        {isSaved && !isSaving && <Badge variant="success">Saved</Badge>}
      </div>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={onTogglePreview}>
          {isPreview ? 'Edit' : 'Preview'}
        </Button>
        <Button
          variant="primary"
          size="sm"
          disabled={!canPublish}
          loading={isPublishing}
          onClick={onPublish}
        >
          Publish
        </Button>
      </div>
    </div>
  );
}
