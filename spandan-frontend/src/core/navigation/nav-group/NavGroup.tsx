import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

/**
 * NavGroup — collapsible group with header + items.
 *
 * Built for v1.5 readiness. Currently unused because no workspace exceeds
 * 10 items.
 */
export interface NavGroupProps {
  title: string;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
}

export function NavGroup({
  title,
  defaultOpen = true,
  className,
  children,
}: NavGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 text-caption uppercase tracking-wide text-text-tertiary hover:text-text-secondary h-7 px-2 rounded"
      >
        <Chevron className="h-3 w-3" aria-hidden="true" />
        {title}
      </button>
      {open ? <div className="flex flex-col gap-0.5">{children}</div> : null}
    </div>
  );
}