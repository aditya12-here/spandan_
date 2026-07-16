import { Button } from '@/core/design-system/components/Button';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/core/design-system/components/Card';

interface GenerationActionsProps {
  savedFlag: boolean;
  hasDrafts: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  isDeleting: boolean;
  onSave: () => void;
  onPublish: () => void;
  onRegenerate: () => void;
  onDelete: () => void;
}

export function GenerationActions({
  savedFlag,
  hasDrafts,
  isSaving,
  isPublishing,
  isDeleting,
  onSave,
  onPublish,
  onRegenerate,
  onDelete,
}: GenerationActionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions</CardTitle>
      </CardHeader>
      <CardBody>
        <p className="text-sm text-text-secondary">
          {savedFlag
            ? 'This question set has been saved.'
            : hasDrafts
              ? 'You have unsaved draft edits.'
              : 'Save this question set before publishing.'}
        </p>
      </CardBody>
      <CardFooter className="flex gap-2">
        {!savedFlag && (
          <Button onClick={onSave} loading={isSaving} disabled={isSaving}>
            Save Set
          </Button>
        )}
        <Button onClick={onPublish} loading={isPublishing} disabled={isPublishing}>
          Publish
        </Button>
        <Button variant="outline" onClick={onRegenerate}>
          Regenerate
        </Button>
        <Button
          variant="danger"
          onClick={onDelete}
          loading={isDeleting}
          disabled={isDeleting}
        >
          Delete Set
        </Button>
      </CardFooter>
    </Card>
  );
}
