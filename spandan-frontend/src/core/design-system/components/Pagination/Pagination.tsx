import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '../Button';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * DataPagination — page-number pagination control.
 *
 * Per the design prompt, "infinite scroll" is feature-layer territory (the
 * component stays the same; the data-loading strategy differs). This primitive
 * gives feature screens a page-based control they can drop in.
 *
 * If `total` is 0 or `pageSize` is 0, the component renders nothing — there's
 * nothing to paginate.
 *
 * Page numbers shown: 1 ... current-1 [current] current+1 ... last (with
 * ellipses when there's a gap). Always shows first and last page so users
 * can jump.
 */

interface DataPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** Show "First" / "Last" buttons. Default false (mobile) / true (desktop). */
  showEdges?: boolean;
  /** Show page-size selector. Default false. */
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
  /** Label for screen readers. */
  ariaLabel?: string;
  className?: string;
}

function getPageRange(current: number, last: number): (number | 'ellipsis')[] {
  if (last <= 7) {
    return Array.from({ length: last }, (_, i) => i + 1);
  }
  const range: (number | 'ellipsis')[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(last - 1, current + 1);
  if (left > 2) range.push('ellipsis');
  for (let i = left; i <= right; i++) range.push(i);
  if (right < last - 1) range.push('ellipsis');
  range.push(last);
  return range;
}

export function DataPagination({
  page,
  pageSize,
  total,
  onPageChange,
  showEdges = false,
  pageSizeOptions,
  onPageSizeChange,
  ariaLabel = 'Pagination',
  className,
}: DataPaginationProps) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  const range = useMemo(() => getPageRange(page, last), [page, last]);

  if (total === 0 || pageSize === 0) return null;

  const goFirst = page > 1;
  const goPrev = page > 1;
  const goNext = page < last;
  const goLast = page < last;

  return (
    <nav
      aria-label={ariaLabel}
      className={cn('flex items-center justify-between gap-3', className)}
    >
      <div className="text-caption text-text-secondary tnum">
        Page <span className="text-text-primary font-medium">{page}</span> of {last}
        <span className="mx-2 opacity-50">·</span>
        {total.toLocaleString()} total
      </div>

      <ul className="flex items-center gap-1 m-0 p-0 list-none">
        {showEdges && (
          <li>
            <Button
              variant="ghost"
              size="sm"
              disabled={!goFirst}
              onClick={() => goFirst && onPageChange(1)}
              aria-label="First page"
              className="h-8 w-8 p-0"
            >
              <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </li>
        )}
        <li>
          <Button
            variant="ghost"
            size="sm"
            disabled={!goPrev}
            onClick={() => goPrev && onPageChange(page - 1)}
            aria-label="Previous page"
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
        </li>

        {range.map((p, i) =>
          p === 'ellipsis' ? (
            <li
              key={`e-${i}`}
              aria-hidden="true"
              className="h-8 w-8 inline-flex items-center justify-center text-text-tertiary"
            >
              …
            </li>
          ) : (
            <li key={p}>
              <Button
                variant={p === page ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => onPageChange(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? 'page' : undefined}
                className="h-8 min-w-[2rem] px-2"
              >
                {p}
              </Button>
            </li>
          ),
        )}

        <li>
          <Button
            variant="ghost"
            size="sm"
            disabled={!goNext}
            onClick={() => goNext && onPageChange(page + 1)}
            aria-label="Next page"
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </li>
        {showEdges && (
          <li>
            <Button
              variant="ghost"
              size="sm"
              disabled={!goLast}
              onClick={() => goLast && onPageChange(last)}
              aria-label="Last page"
              className="h-8 w-8 p-0"
            >
              <ChevronsRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </li>
        )}
      </ul>

      {pageSizeOptions && onPageSizeChange && (
        <div className="flex items-center gap-2 text-caption text-text-secondary">
          <label htmlFor="page-size">Rows per page</label>
          <select
            id="page-size"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 px-2 text-body-sm rounded-md border border-border-default bg-surface text-text-primary"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      )}
    </nav>
  );
}