import { Dialog } from '@/core/design-system/components/Dialog/Dialog';
import type { ResourceDTO } from '../types';

interface DeleteResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: ResourceDTO | null;
  onConfirm: (resource: ResourceDTO) => Promise<void>;
}

export function DeleteResourceDialog({
  open,
  onOpenChange,
  resource,
  onConfirm,
}: DeleteResourceDialogProps) {
  if (!resource) return null;

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      variant="delete"
      title="Delete Resource"
      description={`Are you sure you want to delete "${resource.title}"? This action cannot be undone.`}
      confirmLabel="Delete"
      onConfirm={() => onConfirm(resource)}
    />
  );
}
