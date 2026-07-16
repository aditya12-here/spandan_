import { useState } from 'react';
import { Dialog } from '@/core/design-system/components/Dialog/Dialog';
import { Input } from '@/core/design-system/components/Input';
import { Select } from '@/core/design-system/components/Select';
import type { SelectOption } from '@/core/design-system/components/Select';
import type { CreateResourceRequest } from '../types';

interface CreateResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId?: string;
  onSubmit: (data: CreateResourceRequest) => Promise<void>;
  categories?: { id: string; name: string }[];
}

const RESOURCE_TYPE_OPTIONS: SelectOption[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'video', label: 'Video' },
  { value: 'document', label: 'Document' },
  { value: 'link', label: 'Link' },
  { value: 'image', label: 'Image' },
  { value: 'other', label: 'Other' },
];

export function CreateResourceDialog({
  open,
  onOpenChange,
  categoryId,
  onSubmit,
  categories,
}: CreateResourceDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('document');
  const [url, setUrl] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(categoryId ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setTitle('');
    setDescription('');
    setType('document');
    setUrl('');
    setSelectedCategoryId(categoryId ?? '');
    setError(null);
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!url.trim()) {
      setError('URL is required');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        type: type as CreateResourceRequest['type'],
        url: url.trim(),
        categoryId: selectedCategoryId || undefined,
      });
      reset();
      onOpenChange(false);
    } catch {
      setError('Failed to create resource. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions: SelectOption[] = [
    { value: '', label: 'No category' },
    ...(categories ?? []).map((c) => ({
      value: c.id,
      label: c.name,
    })),
  ];

  const handleDialogConfirm = () => {
    const form = document.getElementById('create-resource-form') as HTMLFormElement;
    if (form) form.requestSubmit();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      variant="session"
      title="Add Resource"
      onConfirm={handleDialogConfirm}
      confirming={submitting}
      confirmLabel="Add Resource"
      cancelLabel="Cancel"
      disabled={submitting}
    >
      <form id="create-resource-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="resource-title" className="text-sm font-medium">
            Title *
          </label>
          <Input
            id="resource-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Resource title"
            maxLength={200}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="resource-description" className="text-sm font-medium">
            Description
          </label>
          <textarea
            id="resource-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description (optional)"
            maxLength={1000}
            rows={3}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="resource-type" className="text-sm font-medium">
            Type *
          </label>
          <Select
            id="resource-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            options={RESOURCE_TYPE_OPTIONS}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="resource-url" className="text-sm font-medium">
            URL *
          </label>
          <Input
            id="resource-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            type="url"
            required
          />
        </div>
        {categories && categories.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resource-category" className="text-sm font-medium">
              Category
            </label>
            <Select
              id="resource-category"
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              options={categoryOptions}
            />
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </form>
    </Dialog>
  );
}
