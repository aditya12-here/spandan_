import { useState, useEffect } from 'react';
import { Dialog } from '@/core/design-system/components/Dialog/Dialog';
import { Input } from '@/core/design-system/components/Input';
import { Select, type SelectOption } from '@/core/design-system/components/Select';
import type { ResourceDTO, UpdateResourceRequest } from '../types';

interface EditResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: ResourceDTO | null;
  onSubmit: (resourceId: string, data: UpdateResourceRequest) => Promise<void>;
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

export function EditResourceDialog({
  open,
  onOpenChange,
  resource,
  onSubmit,
  categories,
}: EditResourceDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ResourceDTO['type']>('document');
  const [url, setUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (resource) {
      setTitle(resource.title);
      setDescription(resource.description ?? '');
      setType(resource.type);
      setUrl(resource.url);
      setCategoryId(resource.categoryId ?? '');
    }
  }, [resource]);

  const submitForm = async () => {
    if (!resource) return;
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
      await onSubmit(resource.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        url: url.trim(),
        categoryId: categoryId || undefined,
      });
      onOpenChange(false);
    } catch {
      setError('Failed to update resource. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitForm();
  };

  const categoryOptions: SelectOption[] = [
    { value: '', label: 'No category' },
    ...(categories ?? []).map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <Dialog
      open={open}
      onClose={() => onOpenChange(false)}
      variant="confirmation"
      title="Edit Resource"
      onConfirm={submitForm}
      confirming={submitting}
      confirmLabel="Save Changes"
      cancelLabel="Cancel"
    >
      <form id="edit-resource-form" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-body-sm font-medium text-text-primary" htmlFor="edit-resource-title">
              Title <span className="text-feedback-error ml-0.5" aria-hidden="true">*</span>
            </label>
            <Input
              id="edit-resource-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Resource title"
              maxLength={200}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-body-sm font-medium text-text-primary" htmlFor="edit-resource-description">
              Description
            </label>
            <textarea
              id="edit-resource-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description (optional)"
              maxLength={1000}
              rows={3}
              className="w-full rounded-md border bg-surface p-2 text-sm text-text-primary border-border-default focus:border-border-focus focus:ring-2 focus:ring-border-focus/20 outline-none resize-none"
            />
          </div>
          <Select
            label="Type"
            value={type}
            onChange={(e) => setType(e.target.value as ResourceDTO['type'])}
            options={RESOURCE_TYPE_OPTIONS}
            required
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-body-sm font-medium text-text-primary" htmlFor="edit-resource-url">
              URL <span className="text-feedback-error ml-0.5" aria-hidden="true">*</span>
            </label>
            <Input
              id="edit-resource-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              type="url"
              required
            />
          </div>
          {categories && categories.length > 0 && (
            <Select
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              options={categoryOptions}
            />
          )}
          {error && <p className="text-body-sm text-feedback-error">{error}</p>}
        </div>
      </form>
    </Dialog>
  );
}
