import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';

export function NotificationSkeleton() {
  return (
    <div className="flex flex-col gap-2 p-4 border-b border-border-subtle" aria-busy="true">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-3/4" />
    </div>
  );
}
