import type { ResourceDTO } from '../types';
import ResourceCard from './ResourceCard';

interface ResourceGridProps {
  resources: ResourceDTO[];
  getCategoryName?: (categoryId?: string) => string | undefined;
  onEdit: (resource: ResourceDTO) => void;
  onDelete: (resource: ResourceDTO) => void;
  onTogglePublish: (resource: ResourceDTO) => void;
}

export default function ResourceGrid({
  resources,
  getCategoryName,
  onEdit,
  onDelete,
  onTogglePublish,
}: ResourceGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {resources.map((resource) => (
        <ResourceCard
          key={resource.id}
          resource={resource}
          getCategoryName={getCategoryName}
          onEdit={onEdit}
          onDelete={onDelete}
          onTogglePublish={onTogglePublish}
        />
      ))}
    </div>
  );
}
