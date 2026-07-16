import { Library } from 'lucide-react';
import { EmptyState } from '@/core/design-system/components/EmptyState/EmptyState';

interface ResourceEmptyStateProps {
  hasSession: boolean;
  hasSearch?: boolean;
  hasCategory?: boolean;
  hasResources?: boolean;
}

export function ResourceEmptyState({
  hasSession,
  hasSearch,
  hasCategory,
  hasResources,
}: ResourceEmptyStateProps) {
  if (!hasSession) {
    return (
      <EmptyState
        icon={Library}
        title="Select a session"
        description="Select a session to manage resources."
      />
    );
  }

  if (hasSearch) {
    return (
      <EmptyState
        icon={Library}
        title="No matches"
        description="No resources match your search."
      />
    );
  }

  if (hasCategory) {
    return (
      <EmptyState
        icon={Library}
        title="No resources in this category"
        description="Try selecting a different category."
      />
    );
  }

  if (!hasResources) {
    return (
      <EmptyState
        icon={Library}
        title="No resources yet"
        description="No resources added yet. Click 'Add Resource' to get started."
      />
    );
  }

  return null;
}
