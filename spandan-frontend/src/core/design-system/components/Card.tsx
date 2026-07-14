import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../foundation/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds vertical padding (use on cards that contain a header/body, not just for spacing) */
  padded?: boolean;
  /** When true, the card is interactive (hover/focus states + cursor) */
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Card — the default surface container. Hairline border, no drop shadow.
 * Interactive cards show subtle hover/active states; click handling stays on the caller
 * (use a wrapping <button> or onClick — we keep Card semantically a div).
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { padded = true, interactive = false, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'bg-surface border border-border-subtle rounded-lg',
        'transition-colors duration-fast ease-standard',
        padded && 'p-5',
        interactive &&
          'hover:border-border-default cursor-pointer focus-visible:ring-2 focus-visible:ring-border-focus',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
});

export function CardHeader({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-start justify-between gap-4 mb-4', className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-h4 font-semibold text-text-primary m-0', className)} {...rest}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-body-sm text-text-secondary m-0 mt-1', className)} {...rest}>
      {children}
    </p>
  );
}

export function CardBody({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('text-body text-text-primary', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-5 pt-4 border-t border-border-subtle flex items-center gap-3', className)}
      {...rest}
    >
      {children}
    </div>
  );
}