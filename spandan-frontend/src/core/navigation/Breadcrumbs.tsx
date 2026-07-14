import { Link, useLocation } from 'react-router-dom';
import { Home, ChevronRight, ArrowLeft } from 'lucide-react';
import { useResponsive } from '@/core/layout/hooks/useResponsiveBreakpoint';
import { useAuthStore } from '@/modules/authentication/store';
import { autoBreadcrumbs } from './utils/breadcrumbHelpers';
import { cn } from '@/core/design-system/foundation/cn';

interface Crumb {
  path: string;
  label: string;
  icon?: unknown;
}

interface BreadcrumbsProps {
  labelMap?: Record<string, string>;
  className?: string;
}

export function Breadcrumbs({ labelMap, className }: BreadcrumbsProps) {
  const location = useLocation();
  const role = useAuthStore((s) => s.user?.role ?? null);
  const { isMobile } = useResponsive();

  const path = location.pathname;
  if (path === '/' || path === '') return null;

  const auto = autoBreadcrumbs(path, role);
  const merged: Crumb[] = [];
  const segs = path.split('/').filter(Boolean);

  segs.forEach((seg, idx) => {
    const prefix = '/' + segs.slice(0, idx + 1).join('/');
    const fromAuto = auto.find((c) => c.path === prefix);
    if (fromAuto) {
      merged.push(fromAuto);
      return;
    }
    const fallback = labelMap?.[seg] ?? labelMap?.[prefix];
    if (fallback) {
      merged.push({ path: prefix, label: fallback });
      return;
    }
  });

  if (merged.length === 0) return null;

  if (isMobile && merged.length >= 2) {
    const parent = merged[merged.length - 2];
    return (
      <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1 text-body-sm', className)}>
        <Link
          to={parent.path}
          className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors duration-fast"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="truncate max-w-[10rem]">{parent.label}</span>
        </Link>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'flex items-center gap-1 text-body-sm overflow-hidden whitespace-nowrap',
        'mask-fade-r',
        className,
      )}
    >
      <ol className="flex items-center gap-1 m-0 p-0 list-none">
        <li>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary shrink-0"
            aria-label="Home"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </Link>
        </li>
        {merged.map((c, idx) => {
          const isLast = idx === merged.length - 1;
          return (
            <li key={c.path} className="flex items-center gap-1 min-w-0">
              <ChevronRight
                className="h-3 w-3 text-text-tertiary shrink-0"
                aria-hidden="true"
              />
              {isLast ? (
                <span
                  className="text-text-primary font-medium truncate"
                  aria-current="page"
                >
                  {c.label}
                </span>
              ) : (
                <Link
                  to={c.path}
                  className="text-text-secondary hover:text-text-primary truncate"
                >
                  {c.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}