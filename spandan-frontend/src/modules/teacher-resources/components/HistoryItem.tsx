import { Badge } from '@/core/design-system/components/Badge';
import { FileText, File, Video, Link, Image, Paperclip } from 'lucide-react';
import type { ResourceVersionDTO } from '../types';

interface HistoryItemProps {
  entry: ResourceVersionDTO;
}

const changeTypeConfig: Record<
  ResourceVersionDTO['changeType'],
  { label: string; variant: 'success' | 'info' | 'warning' | 'error' }
> = {
  created: { label: 'Created', variant: 'success' },
  updated: { label: 'Updated', variant: 'info' },
  published: { label: 'Published', variant: 'success' },
  unpublished: { label: 'Unpublished', variant: 'warning' },
  deleted: { label: 'Deleted', variant: 'error' },
};

const typeIcons: Record<string, typeof FileText> = {
  pdf: FileText,
  video: Video,
  document: File,
  link: Link,
  image: Image,
  other: Paperclip,
};

export function HistoryItem({ entry }: HistoryItemProps) {
  const config = changeTypeConfig[entry.changeType];
  const Icon = typeIcons[entry.type] ?? Paperclip;

  return (
    <div className="flex items-start gap-3 py-3 border-b border-border last:border-b-0">
      <Icon className="h-5 w-5 text-text-secondary mt-0.5 shrink-0" aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm truncate">{entry.title}</span>
          <Badge variant={config.variant}>{config.label}</Badge>
        </div>
        <p className="text-sm text-text-secondary mt-1">
          {new Date(entry.changedAt).toLocaleDateString()}
          {entry.changedBy && ` by ${entry.changedBy}`}
        </p>
      </div>
    </div>
  );
}
