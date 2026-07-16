import { Skeleton } from '@/core/design-system/components';
import { Card, CardBody } from '@/core/design-system/components/Card';

function TimelineSkeleton() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="relative pl-8">
          <div className="absolute left-2 top-2 w-4 h-4 rounded-full bg-gray-200 dark:bg-gray-700" />
          <Card>
            <CardBody>
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-4 w-48" />
              </div>
            </CardBody>
          </Card>
        </div>
      ))}
    </div>
  );
}

export { TimelineSkeleton };
