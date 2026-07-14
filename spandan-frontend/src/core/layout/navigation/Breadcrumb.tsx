import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Home, ChevronRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/core/design-system/foundation/cn';
import { useResponsive } from '../hooks/useResponsiveBreakpoint';

/**
 * Breadcrumb — responsive breadcrumb trail.
 *
 * On mobile: shows back button + home. On desktop: full trail with
 * middle-truncation for long paths.
 */
export function Breadcrumb() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);
  const { isMobile } = useResponsive();
  const [hidden, setHidden] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    const observer = new ResizeObserver(() => {
      setHidden(el.scrollWidth > el.clientWidth);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [segments.length]);

  if (segments.length === 0) return null;

  if (isMobile && segments.length >= 2) {
    const parent = `/${segments.slice(0, -1).join('/')}`;
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-body-sm">
        <Link
          to={parent}
          className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary transition-colors duration-fast"
          aria-label="Go back"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="truncate max-w-[10rem]">{titleCase(segments[segments.length - 2])}</span>
        </Link>
      </nav>
    );
  }

  return (
    <nav
      ref={ref}
      aria-label="Breadcrumb"
      className={cn(
        'flex items-center gap-1 text-body-sm overflow-hidden whitespace-nowrap',
        hidden && 'mask-fade-r',
      )}
    >
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary shrink-0"
        aria-label="Home"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
      </Link>
      {segments.map((seg, idx) => {
        const path = `/${segments.slice(0, idx + 1).join('/')}`;
        const isLast = idx === segments.length - 1;
        return (
          <span key={path} className="flex items-center gap-1 min-w-0">
            <ChevronRight className="h-3 w-3 text-text-tertiary shrink-0" aria-hidden="true" />
            {isLast ? (
              <span className="text-text-primary font-medium truncate" aria-current="page">
                {titleCase(seg)}
              </span>
            ) : (
              <Link
                to={path}
                className="text-text-secondary hover:text-text-primary truncate"
              >
                {titleCase(seg)}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

function titleCase(s: string): string {
  return s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}