import type { ReactNode } from 'react';
import { Breadcrumb } from '../navigation/Breadcrumb';
import { cn } from '@/core/design-system/foundation/cn';

interface PageLayoutProps {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * PageLayout — standard page wrapper.
 *
 * Composes breadcrumb + title + actions bar + content area.
 * Scrollable content; sticky header.
 */
export function PageLayout({
  title,
  description,
  actions,
  children,
  className,
}: PageLayoutProps) {
  return (
    <div className={cn('flex flex-col min-h-full', className)}>
      {(title || actions) && (
        <header className="sticky top-0 z-10 bg-canvas/80 backdrop-blur-sm border-b border-border-subtle px-4 lg:px-8 py-4">
          <div className="mb-3">
            <Breadcrumb />
          </div>
          {(title || actions) && (
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                {title ? (
                  <h1 className="text-h2 font-semibold text-text-primary m-0 truncate">
                    {title}
                  </h1>
                ) : null}
                {description ? (
                  <p className="text-body-sm text-text-secondary m-0 mt-1 truncate">
                    {description}
                  </p>
                ) : null}
              </div>
              {actions ? <div className="flex items-center gap-2 shrink-0">{actions}</div> : null}
            </div>
          )}
        </header>
      )}
      <div className="flex-1 px-4 lg:px-8 py-6 pb-20 lg:pb-6">{children}</div>
    </div>
  );
}