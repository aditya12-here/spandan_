import type { ReactNode } from 'react';
import { cn } from '@/core/design-system/foundation/cn';

type ContainerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

const sizeMap: Record<ContainerSize, string> = {
  xs: 'max-w-container-xs',
  sm: 'max-w-container-sm',
  md: 'max-w-container-md',
  lg: 'max-w-container-lg',
  xl: 'max-w-container-xl',
  '2xl': 'max-w-container-2xl',
  full: 'max-w-full',
};

const padMap: Record<ContainerSize, string> = {
  xs: 'px-3',
  sm: 'px-3',
  md: 'px-4',
  lg: 'px-4 lg:px-6',
  xl: 'px-4 lg:px-8',
  '2xl': 'px-4 lg:px-8',
  full: 'px-0',
};

interface ContentContainerProps {
  children: ReactNode;
  /** Width cap. Default 'lg'. */
  size?: ContainerSize;
  /** Center horizontally. Default true. */
  centered?: boolean;
  className?: string;
}

/**
 * ContentContainer — responsive width wrapper.
 *
 * Caps content to a token-defined max width and applies consistent
 * horizontal padding per size. Use inside `PageLayout` to constrain
 * detail pages, forms, and reports.
 *
 * For dashboards and full-bleed analytics, use `size="full"`.
 */
export function ContentContainer({
  children,
  size = 'lg',
  centered = true,
  className,
}: ContentContainerProps) {
  return (
    <div
      className={cn(
        'w-full',
        sizeMap[size],
        centered && 'mx-auto',
        padMap[size],
        className,
      )}
    >
      {children}
    </div>
  );
}