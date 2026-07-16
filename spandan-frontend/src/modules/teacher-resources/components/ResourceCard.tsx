import {
  FileText,
  Video,
  File,
  Link,
  Image,
  Paperclip,
  ExternalLink,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from '@/core/design-system/components/Card';
import { Badge } from '@/core/design-system/components/Badge';
import { StatusBadge } from '@/core/design-system/data-display/status/StatusBadge';
import { Button } from '@/core/design-system/components/Button';
import { formatDate } from '@/core/utils/date';
import type { ResourceDTO } from '@/modules/teacher-resources/types';

interface ResourceCardProps {
  resource: ResourceDTO;
  categoryName?: string;
  onEdit: (resource: ResourceDTO) => void;
  onDelete: (resource: ResourceDTO) => void;
  onTogglePublish: (resource: ResourceDTO) => void;
}

const typeIconMap: Record<ResourceDTO['type'], typeof FileText> = {
  pdf: FileText,
  video: Video,
  document: File,
  link: Link,
  image: Image,
  other: Paperclip,
};

const typeBadgeClasses: Record<ResourceDTO['type'], string> = {
  pdf: 'bg-red-100 text-red-700',
  video: 'bg-blue-100 text-blue-700',
  document: 'bg-indigo-100 text-indigo-700',
  link: 'bg-green-100 text-green-700',
  image: 'bg-purple-100 text-purple-700',
  other: 'bg-gray-100 text-gray-700',
};

export function ResourceCard({
  resource,
  categoryName,
  onEdit,
  onDelete,
  onTogglePublish,
}: ResourceCardProps) {
  const TypeIcon = typeIconMap[resource.type];

  const handleCardClick = () => {
    window.open(resource.url, '_blank', 'noopener,noreferrer');
  };

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(resource.url, '_blank', 'noopener,noreferrer');
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(resource);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(resource);
  };

  const handleTogglePublish = (e: React.MouseEvent) => {
    e.stopPropagation();
    onTogglePublish(resource);
  };

  return (
    <Card interactive onClick={handleCardClick} className="flex flex-col">
      <CardHeader>
        <div className="flex items-start gap-3 min-w-0">
          <TypeIcon className="h-5 w-5 text-text-secondary shrink-0 mt-0.5" aria-hidden="true" />
          <CardTitle className="truncate">{resource.title}</CardTitle>
        </div>
        <StatusBadge
          status={resource.publishStatus === 'published' ? 'published' : 'pending'}
          hideIcon
        />
      </CardHeader>

      <CardBody className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <Badge className={`capitalize ${typeBadgeClasses[resource.type]}`}>
            {resource.type}
          </Badge>
          {categoryName && (
            <Badge variant="neutral">{categoryName}</Badge>
          )}
        </div>
        {resource.description && (
          <p className="text-body-sm text-text-secondary line-clamp-2">
            {resource.description}
          </p>
        )}
      </CardBody>

      <CardFooter className="flex-col items-start gap-3">
        <span className="text-caption text-text-tertiary">
          Updated {formatDate(new Date(resource.createdAt))}
        </span>
        <div className="flex items-center gap-2 w-full">
          <Button variant="ghost" size="sm" onClick={handleOpen} aria-label={`Open ${resource.title}`}>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Open
          </Button>
          <Button variant="ghost" size="sm" onClick={handleEdit} aria-label={`Edit ${resource.title}`}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDelete} aria-label={`Delete ${resource.title}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleTogglePublish}
            aria-label={resource.publishStatus === 'published' ? `Unpublish ${resource.title}` : `Publish ${resource.title}`}
          >
            {resource.publishStatus === 'published' ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
            {resource.publishStatus === 'published' ? 'Unpublish' : 'Publish'}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
