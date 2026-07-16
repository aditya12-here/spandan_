import { FileText, Video, File, ExternalLink, Image, Paperclip } from 'lucide-react';
import { ErrorBanner } from '@/core/design-system/components/ErrorBanner/ErrorBanner';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';
import { CardSkeleton } from '@/core/design-system/components/Skeleton/Skeleton';
import type { ResourceDTO } from '../types';

interface ResourcesSectionProps {
  resources: ResourceDTO[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

const RESOURCE_ICONS: Record<ResourceDTO['type'], React.ReactNode> = {
  pdf: <FileText className="w-5 h-5" />,
  video: <Video className="w-5 h-5" />,
  document: <File className="w-5 h-5" />,
  link: <ExternalLink className="w-5 h-5" />,
  image: <Image className="w-5 h-5" />,
  other: <Paperclip className="w-5 h-5" />,
};

const RESOURCE_LABELS: Record<ResourceDTO['type'], string> = {
  pdf: 'PDF',
  video: 'Video',
  document: 'Document',
  link: 'Link',
  image: 'Image',
  other: 'File',
};

function formatFileSize(bytes?: number): string | null {
  if (!bytes) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ResourceCard({ resource }: { resource: ResourceDTO }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-4">
      <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500 shrink-0">
        {RESOURCE_ICONS[resource.type]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{resource.title}</p>
        {resource.description && (
          <p className="text-sm text-gray-500 truncate">{resource.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-400">{RESOURCE_LABELS[resource.type]}</span>
          {formatFileSize(resource.sizeBytes) && (
            <>
              <span className="text-xs text-gray-300">·</span>
              <span className="text-xs text-gray-400">{formatFileSize(resource.sizeBytes)}</span>
            </>
          )}
        </div>
      </div>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
        aria-label={`Open ${resource.title} (${RESOURCE_LABELS[resource.type]})`}
      >
        Open
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}

export function ResourcesSection({ resources, isLoading, error, onRetry }: ResourcesSectionProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Resources</h2>
        <div className="space-y-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Resources</h2>
        <ErrorBanner
          title="Failed to load resources"
          retry={onRetry ? <button onClick={onRetry} className="text-sm underline">Retry</button> : undefined}
        />
      </section>
    );
  }

  if (!resources?.length) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Resources</h2>
        <EmptyState
          icon={<Paperclip className="w-8 h-8" />}
          title="No resources shared"
          description="The teacher has not shared any resources for this session yet."
        />
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">Resources</h2>
      <div className="space-y-3">
        {resources.map((resource) => (
          <ResourceCard key={resource.id} resource={resource} />
        ))}
      </div>
    </section>
  );
}
