import { Badge } from '@/core/design-system/components/Badge';
import { Button } from '@/core/design-system/components/Button';
import { StatusBadge } from '@/core/design-system/data-display/status/StatusBadge';
import { FileText, File, Video, Link, Image, Paperclip, ExternalLink, Pencil, Trash2, Send, EyeOff } from 'lucide-react';
import type { ResourceDTO } from '../types';

interface ResourceGridProps {
  resources: ResourceDTO[];
  getCategoryName: (categoryId?: string) => string | undefined;
  onEdit: (resource: ResourceDTO) => void;
  onDelete: (resource: ResourceDTO) => void;
  onTogglePublish: (resource: ResourceDTO) => void;
}

const typeIcons: Record<string, typeof FileText> = {
  pdf: FileText,
  video: Video,
  document: File,
  link: Link,
  image: Image,
  other: Paperclip,
};

export function ResourceGrid({ resources, getCategoryName, onEdit, onDelete, onTogglePublish }: ResourceGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {resources.map((resource) => {
        const Icon = typeIcons[resource.type] ?? Paperclip;
        return (
          <div
            key={resource.id}
            className="border border-border rounded-lg p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start gap-3">
              <Icon className="h-5 w-5 text-text-secondary mt-0.5 shrink-0" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm truncate">{resource.title}</span>
                  <Badge variant="neutral">{resource.type}</Badge>
                  <StatusBadge status={resource.publishStatus === 'published' ? 'active' : 'inactive'} />
                </div>
                {resource.description && (
                  <p className="text-sm text-text-secondary line-clamp-2 mb-2">{resource.description}</p>
                )}
                <div className="flex items-center gap-2 text-xs text-text-secondary">
                  <span>{new Date(resource.createdAt).toLocaleDateString()}</span>
                  {getCategoryName(resource.categoryId) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryName(resource.categoryId)}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border">
              <Button variant="ghost" size="sm" onClick={() => window.open(resource.url, '_blank', 'noopener,noreferrer')}>
                <ExternalLink className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEdit(resource)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(resource)}>
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onTogglePublish(resource)}>
                {resource.publishStatus === 'published' ? <EyeOff className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
