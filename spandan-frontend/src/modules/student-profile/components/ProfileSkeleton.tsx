import { Skeleton } from '@/core/design-system/components/Skeleton/Skeleton';

export function ProfileSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <div className="bg-surface border border-border-subtle rounded-lg p-8 flex flex-col items-center text-center gap-3">
        <Skeleton rounded="full" className="h-16 w-16" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-56" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="bg-surface border border-border-subtle rounded-lg p-5 flex flex-col gap-4">
        <Skeleton className="h-5 w-36" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex flex-col gap-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
      </div>
    </div>
  );
}
