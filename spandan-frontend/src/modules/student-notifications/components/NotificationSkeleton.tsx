export function NotificationSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading notifications" className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 p-4 animate-pulse">
          <div className="h-8 w-8 rounded-full bg-gray-200 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-200" />
          </div>
          <div className="h-3 w-10 rounded bg-gray-200 shrink-0" />
        </div>
      ))}
    </div>
  );
}
