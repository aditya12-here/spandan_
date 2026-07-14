import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

/**
 * Layout primitives — building blocks for page composition.
 *
 * Every primitive uses Foundation spacing tokens. Names match common
 * design-system vocabulary (Stack, Cluster, Spacer) so muscle memory
 * transfers.
 */

type Gap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const gapClasses: Record<Gap, string> = {
  none: 'gap-0',
  xs: 'gap-2',
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
  '2xl': 'gap-12',
};

const gapStyle: Record<Gap, string> = {
  none: '0',
  xs: 'var(--space-2)',
  sm: 'var(--space-3)',
  md: 'var(--space-4)',
  lg: 'var(--space-6)',
  xl: 'var(--space-8)',
  '2xl': 'var(--space-12)',
};

/**
 * Stack — vertical rhythm.
 *
 * Default direction is vertical. Use `direction="horizontal"` for rows.
 */
interface StackProps {
  children: ReactNode;
  direction?: 'vertical' | 'horizontal';
  gap?: Gap;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
  as?: 'div' | 'section' | 'header' | 'footer' | 'nav' | 'main' | 'article';
  className?: string;
  style?: CSSProperties;
}

const alignMap = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const justifyMap = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
};

export function Stack({
  children,
  direction = 'vertical',
  gap = 'md',
  align,
  justify,
  wrap,
  as: Tag = 'div',
  className,
  style,
}: StackProps) {
  return (
    <Tag
      className={cn(
        'flex',
        direction === 'vertical' ? 'flex-col' : 'flex-row',
        gapClasses[gap],
        align ? alignMap[align] : '',
        justify ? justifyMap[justify] : '',
        wrap && 'flex-wrap',
        className,
      )}
      style={style}
    >
      {children}
    </Tag>
  );
}

/**
 * Cluster — inline row with wrap.
 *
 * For toolbars, button rows, breadcrumb groups. Wraps to a new line
 * on narrow viewports.
 */
interface ClusterProps {
  children: ReactNode;
  gap?: Gap;
  align?: 'start' | 'center' | 'end';
  justify?: 'start' | 'center' | 'end' | 'between';
  className?: string;
}

export function Cluster({
  children,
  gap = 'sm',
  align = 'center',
  justify,
  className,
}: ClusterProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center',
        gapClasses[gap],
        alignMap[align],
        justify ? justifyMap[justify] : '',
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * Spacer — flexible or fixed space.
 *
 * When `flex` is true (default), it grows to fill available space
 * (e.g. between two toolbar items). When `size` is set, it renders a
 * fixed token gap.
 */
interface SpacerProps {
  flex?: boolean;
  size?: Gap;
}

export function Spacer({ flex = true, size }: SpacerProps) {
  if (flex) {
    return <div className="flex-1 min-w-0" aria-hidden="true" />;
  }
  return (
    <div
      aria-hidden="true"
      className="shrink-0"
      style={{ width: gapStyle[size ?? 'md'], height: gapStyle[size ?? 'md'] }}
    />
  );
}

/**
 * Divider — semantic horizontal or vertical rule.
 */
interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  spacing?: Gap;
  /** Custom label for screen readers (default "Separator"). */
  label?: string;
  className?: string;
}

export function Divider({
  orientation = 'horizontal',
  spacing = 'md',
  label = 'Separator',
  className,
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        className={cn(
          'w-px self-stretch bg-border-subtle',
          spacing === 'none' ? 'mx-0' : 'mx-2',
          className,
        )}
      />
    );
  }
  return (
    <div
      role="separator"
      aria-label={label}
      className={cn(
        'h-px w-full bg-border-subtle',
        spacing === 'none' ? 'my-0' : 'my-3',
        className,
      )}
    />
  );
}

/**
 * Toolbar — sticky cluster of controls.
 *
 * Wraps `Cluster` with sticky positioning. Use at the top of dense
 * lists, dashboards, and editors.
 */
interface ToolbarProps {
  children: ReactNode;
  gap?: Gap;
  /** Sticky position from top of scroll root. Default uses Header height. */
  sticky?: boolean;
  /** Optional bottom border. */
  bordered?: boolean;
  className?: string;
}

export function Toolbar({
  children,
  gap = 'sm',
  sticky = false,
  bordered = false,
  className,
}: ToolbarProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 py-2',
        sticky && 'sticky top-14 z-sticky bg-canvas/80 backdrop-blur-sm',
        bordered && 'border-b border-border-subtle',
        gapClasses[gap],
        className,
      )}
    >
      {children}
    </div>
  );
}